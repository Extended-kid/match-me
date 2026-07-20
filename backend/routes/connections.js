import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/auth.js";
import {
    getIncomingRequestUserIds,
    getIncomingRequests,
    getOutgoingRequests,
    updateConnectionRequests,
} from "../utils/connections.js";

const router = express.Router();

// Get all sented requests for authorized user
router.get("/sent", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;

        const requests = await getOutgoingRequests(userId);

        return res.json({ requests });
    } catch (error) {
        console.error("GET SENT CONNECTION REQUESTS ERROR:", error);
        return res.status(500).json({ message: "Server error" });
    }
});

// Get all incoming request for authorized user
router.get("/incoming", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;

        const requests = await getIncomingRequests(userId);

        return res.json({ requests });
    } catch (error) {
        console.error("GET INCOMING CONNECTION REQUESTS ERROR:", error);
        return res.status(500).json({ message: "Server error" });
    }
});

// Post new request from authorized user
router.post("/request/:targetId", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.targetId);

        if (Number.isNaN(targetUserId)) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        if (currentUserId === targetUserId) {
            return res.status(404).json({
                message: "You cannot request yourself",
            });
        }

        const result = await pool.query(
            `INSERT INTO connection_requests (
                sender_id,
                receiver_id,
                declined
            )
            VALUES ($1, $2, $3)
            ON CONFLICT (sender_id,
                receiver_id) DO NOTHING
            RETURNING *`,
            [currentUserId, targetUserId, false],
        );

        if (result.rows.length > 0) {
            const io = req.app.get("io");
            updateConnectionRequests(io, currentUserId, targetUserId);
        }

        return res.status(201).json({
            message: "Request add successfully",
        });
    } catch (error) {
        console.error("Failed to add request:", error);
        return res.status(500).json({
            message: "Failed to add request:",
        });
    }
});

// Delete request by id
router.delete("/request/:requestId", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetRequestId = Number(req.params.requestId);

        if (Number.isNaN(targetRequestId)) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const result = await pool.query(
            `DELETE FROM connection_requests
            WHERE id = $1
                AND (sender_id = $2 or receiver_id = $2)
            RETURNING *`,
            [targetRequestId, currentUserId],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Request not found",
            });
        }

        const deletedRequest = result.rows[0];

        const io = req.app.get("io");

        updateConnectionRequests(
            io,
            deletedRequest.sender_id,
            deletedRequest.receiver_id,
        );
        return res.json({
            targetRequestId: result.rows[0],
            message: "Request deleted",
        });
    } catch (error) {
        console.error("Failed to delete request:", error);
        return res.status(500).json({
            message: "Failed to delete request:",
        });
    }
});

// Decline request
router.patch("/request/:requestId", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetRequestId = Number(req.params.requestId);

        if (Number.isNaN(targetRequestId)) {
            return res.status(400).json({
                message: "Invalid request id",
            });
        }

        const result = await pool.query(
            `UPDATE connection_requests
             SET declined = true
             WHERE id = $1
             AND receiver_id = $2
             RETURNING *`,
            [targetRequestId, currentUserId],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Request not found",
            });
        }

        const deletedRequest = result.rows[0];

        const io = req.app.get("io");

        updateConnectionRequests(
            io,
            deletedRequest.sender_id,
            deletedRequest.receiver_id,
        );

        return res.json({
            message: "Request declined",
            request: result.rows[0],
        });
    } catch (error) {
        console.error("Failed to decline request:", error);
        return res.status(500).json({
            message: "Failed to decline request",
        });
    }
});

// Get all user IDs connected with authorized user
router.get("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;

        const connections = await pool.query(
            `SELECT user_one_id, user_two_id
            FROM connected_pairs
            WHERE user_one_id = $1 OR user_two_id = $1`,
            [userId],
        );

        const idList = connections.rows.map((connection) => {
            if (connection.user_one_id === userId) {
                return connection.user_two_id;
            }

            return connection.user_one_id;
        });

        return res.json({ connectedUsers: idList });
    } catch (error) {
        console.error("Failed to get connection:", error);
        return res.status(500).json({
            message: "Failed to get connection",
        });
    }
});

// Add authorized user connection
router.post("/accept/:userId", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        if (Number.isNaN(targetUserId)) {
            return res.status(400).json({
                message: "Invalid user id",
            });
        }

        if (currentUserId === targetUserId) {
            return res.status(400).json({
                message: "You cannot connect to yourself",
            });
        }

        const incomingRequestUserIds =
            await getIncomingRequestUserIds(currentUserId);

        if (!incomingRequestUserIds.includes(targetUserId)) {
            return res.status(404).json({
                message: "Request not found",
            });
        }

        const userOneId = Math.min(currentUserId, targetUserId);
        const userTwoId = Math.max(currentUserId, targetUserId);

        await pool.query(
            `INSERT INTO connected_pairs (
                user_one_id,
                user_two_id
            )
            VALUES ($1, $2)
            ON CONFLICT (user_one_id, user_two_id) DO NOTHING`,
            [userOneId, userTwoId],
        );

        await pool.query(
            `DELETE FROM connection_requests
             WHERE sender_id = $1
             AND receiver_id = $2`,
            [targetUserId, currentUserId],
        );

        const io = req.app.get("io");

        updateConnectionRequests(io, currentUserId, targetUserId);

        return res.status(201).json({
            message: `${targetUserId} connected`,
        });
    } catch (error) {
        console.error("Failed to connect users:", error);
        return res.status(500).json({
            message: "Failed to connect users",
        });
    }
});

// Delete authorized user connection
router.delete("/:userId", authMiddleware, async (req, res) => {
    const client = await pool.connect();

    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        if (Number.isNaN(targetUserId)) {
            return res.status(400).json({ message: "Invalid user id" });
        }

        if (currentUserId === targetUserId) {
            return res
                .status(400)
                .json({ message: "You cannot disconnect yourself" });
        }

        const userOneId = Math.min(currentUserId, targetUserId);
        const userTwoId = Math.max(currentUserId, targetUserId);

        await client.query("BEGIN");

        const connectionResult = await client.query(
            "DELETE FROM connected_pairs WHERE user_one_id = $1 AND user_two_id = $2 RETURNING *",
            [userOneId, userTwoId],
        );

        if (connectionResult.rows.length === 0) {
            await client.query("ROLLBACK");
            return res.status(404).json({ message: "Connection not found" });
        }

        const chatResult = await client.query(
            "SELECT id FROM chats WHERE user_one_id = $1 AND user_two_id = $2",
            [userOneId, userTwoId],
        );

        const deletedChatId = chatResult.rows[0]?.id ?? null;

        if (deletedChatId !== null) {
            await client.query("DELETE FROM chats WHERE id = $1", [
                deletedChatId,
            ]);
        }

        await client.query("COMMIT");

        const io = req.app.get("io");
        updateConnectionRequests(io, currentUserId, targetUserId);

        if (deletedChatId !== null) {
            const payload = { chatId: deletedChatId, removedBy: currentUserId };
            io.to("user_" + userOneId).emit("chat_deleted", payload);
            io.to("user_" + userTwoId).emit("chat_deleted", payload);
        }

        return res.status(200).json({
            message: targetUserId + " disconnected",
            connection: connectionResult.rows[0],
            deletedChatId,
        });
    } catch (error) {
        try {
            await client.query("ROLLBACK");
        } catch {}

        console.error("Failed to disconnect users:", error);
        return res.status(500).json({
            message: "Failed to disconnect users",
        });
    } finally {
        client.release();
    }
});

export default router;
