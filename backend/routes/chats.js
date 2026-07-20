import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import pool from "../config/db.js";
import { areUsersConnected } from "../utils/connections.js";
import { getChatUsers } from "../utils/chat.js";

const router = express.Router();

// Get all chats IDs for authorized user
router.get("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;

        const chats = await pool.query(
            `SELECT id, user_one_id, user_two_id, created_at
            FROM chats
            WHERE user_one_id = $1 OR user_two_id = $1
            ORDER BY created_at DESC`,
            [userId],
        );

        return res.json({ chats: chats.rows });
    } catch (error) {
        console.error("Failed to load chats:", error);
        return res.status(500).json({
            message: "Failed to load chats",
        });
    }
});

// Get chat by his id
router.get("/chat/:chatId", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const targetChatId = Number(req.params.chatId);

        if (Number.isNaN(targetChatId)) {
            return res.status(400).json({
                message: "Chat not found",
            });
        }

        const chat = await pool.query(
            `SELECT id, user_one_id, user_two_id, created_at
            FROM chats
            WHERE id = $1
            AND (user_one_id = $2 OR user_two_id = $2)`,
            [targetChatId, userId],
        );

        if (chat.rows.length === 0) {
            return res.status(404).json({
                message: "Chat not found",
            });
        }

        const unreadResult = await pool.query(
            `SELECT COUNT(*)::int AS "unreadCount"
                FROM messages m
                LEFT JOIN chat_read_status crs
                    ON crs.chat_id = m.chat_id
                    AND crs.user_id = $2
                WHERE m.chat_id = $1
                AND m.sender_id <> $2
                AND (
                    crs.last_read_message_id IS NULL
                    OR m.id > crs.last_read_message_id
                )`,
            [targetChatId, userId],
        );

        return res.json({
            ...chat.rows[0],
            unreadCount: unreadResult.rows[0].unreadCount,
        });
    } catch (error) {
        console.error("Failed to laod chat:", error);
        return res.status(500).json({
            message: "Failed to load chat",
        });
    }
});

// Create new chat with target user for authorized user
router.post("/:userId", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        if (Number.isNaN(targetUserId)) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const isConnected = await areUsersConnected(
            currentUserId,
            targetUserId,
        );

        if (!isConnected) {
            return res.status(403).json({
                message: "You can create chat only with connected users",
            });
        }

        const userOneId = Math.min(currentUserId, targetUserId);
        const userTwoId = Math.max(currentUserId, targetUserId);

        const chat = await pool.query(
            `INSERT INTO chats (
                user_one_id,
                user_two_id
            )
            VALUES ($1, $2)
            ON CONFLICT (user_one_id, user_two_id) DO NOTHING
            RETURNING *`,
            [userOneId, userTwoId],
        );

        if (chat.rows.length === 0) {
            const existing = await pool.query(
                `SELECT * FROM chats WHERE user_one_id = $1 AND user_two_id = $2`,
                [userOneId, userTwoId],
            );
            return res.status(200).json({
                message: "Chat already exists",
                chat: existing.rows[0],
            });
        }
        const newChat = chat.rows[0];

        await pool.query(
            `INSERT INTO chat_read_status (chat_id, user_id)
                VALUES
                    ($1, $2),
                    ($1, $3)`,
            [newChat.id, userOneId, userTwoId],
        );

        return res.status(201).json({
            message: "Chat successfully created",
            chat: chat.rows[0],
        });
    } catch (error) {
        console.error("Failed to create chat:", error);
        return res.status(500).json({
            message: "Failed to create chat",
        });
    }
});

// Get messages from chat with pagination
router.get("/:chatId/messages", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetChatId = Number(req.params.chatId);

        const limit = Math.min(Number(req.query.limit) || 10, 50);
        const offset = Number(req.query.offset) || 0;

        if (Number.isNaN(targetChatId)) {
            return res.status(400).json({
                message: "Invalid chat id",
            });
        }

        const chatUsers = await getChatUsers(targetChatId);

        if (!chatUsers) {
            return res.status(404).json({
                message: "Chat not found",
            });
        }

        if (
            chatUsers.user_one_id !== currentUserId &&
            chatUsers.user_two_id !== currentUserId
        ) {
            return res.status(403).json({
                message: "You do not have access to this chat",
            });
        }

        const messages = await pool.query(
            `SELECT *
             FROM messages
             WHERE chat_id = $1
             ORDER BY created_at DESC
             LIMIT $2 OFFSET $3`,
            [targetChatId, limit, offset],
        );

        return res.json({ messages: messages.rows });
    } catch (error) {
        console.error("Failed to load messages:", error);
        return res.status(500).json({
            message: "Failed to load messages",
        });
    }
});

// Send a message in chat
router.post("/:chatId/messages", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetChatId = Number(req.params.chatId);

        const { messageText } = req.body;

        if (Number.isNaN(targetChatId)) {
            return res.status(400).json({
                message: "Invalid chat id",
            });
        }

        if (!messageText || messageText.trim() === "") {
            return res.status(400).json({
                message: "Message text is required",
            });
        }

        const chatUsers = await getChatUsers(targetChatId);

        if (!chatUsers) {
            return res.status(404).json({
                message: "Chat not found",
            });
        }

        if (
            chatUsers.user_one_id !== currentUserId &&
            chatUsers.user_two_id !== currentUserId
        ) {
            return res.status(403).json({
                message: "You do not have access to this chat",
            });
        }

        const message = await pool.query(
            `INSERT INTO messages (
                chat_id,
                sender_id,
                text
            )
            VALUES ($1, $2, $3)
            RETURNING *`,
            [targetChatId, currentUserId, messageText.trim()],
        );

        const targetUserId =
            chatUsers.user_one_id !== currentUserId
                ? chatUsers.user_one_id
                : chatUsers.user_two_id;

        const newMessage = message.rows[0];

        await pool.query(
            `UPDATE chat_read_status
                            SET last_read_message_id=$1
                            WHERE chat_id=$2
                            AND user_id=$3`,
            [newMessage.id, newMessage.chatId, currentUserId],
        );

        const io = req.app.get("io");

        io.to(`chat_${targetChatId}`).emit("new_message", newMessage);
        io.to(`user_${targetUserId}`).emit("unread_messages_update", true);
        io.to(`user_${currentUserId}`)
            .to(`user_${targetUserId}`)
            .emit("chat_preview_updated", newMessage);

        return res.status(201).json({
            chatMessage: newMessage,
            message: "Message successfully added",
        });
    } catch (error) {
        console.error("Failed to send a message:", error);
        return res.status(500).json({
            message: "Failed to send a message",
        });
    }
});

// Read all messages in chat
router.patch("/:chatId/read", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetChatId = Number(req.params.chatId);

        if (Number.isNaN(targetChatId)) {
            return res.status(400).json({
                message: "Invalid chat id",
            });
        }

        const chatUsers = await getChatUsers(targetChatId);

        if (!chatUsers) {
            return res.status(404).json({
                message: "Chat not found",
            });
        }

        if (
            chatUsers.user_one_id !== currentUserId &&
            chatUsers.user_two_id !== currentUserId
        ) {
            return res.status(403).json({
                message: "You do not have access to this chat",
            });
        }

        await pool.query(
            `INSERT INTO chat_read_status (
                chat_id,
                user_id,
                last_read_message_id
            )
            VALUES (
                $1,
                $2,
                (
                    SELECT id
                    FROM messages
                    WHERE chat_id = $1
                    ORDER BY id DESC
                    LIMIT 1
                )
            )
            ON CONFLICT (chat_id, user_id)
            DO UPDATE SET
                last_read_message_id = EXCLUDED.last_read_message_id`,
            [targetChatId, currentUserId],
        );

        return res.status(200).json({
            message: "Messages marked as read",
        });
    } catch (error) {
        console.error("Failed to mark messages as read:", error);

        return res.status(500).json({
            message: "Failed to mark messages as read",
        });
    }
});

// get chat users
router.get("/:chatId/users", authMiddleware, async (req, res) => {
    const currentUserId = req.user.id;
    const chatId = Number(req.params.chatId);

    const chat = await pool.query(
        `SELECT c.user_one_id, c.user_two_id, 
                p1.display_name AS user_one_name,
                p2.display_name AS user_two_name,
                p1.profile_picture_url AS user_one_picture_url,
                p2.profile_picture_url AS user_two_picture_url
         FROM chats c
         JOIN profiles p1 ON p1.user_id = c.user_one_id
         JOIN profiles p2 ON p2.user_id = c.user_two_id
         WHERE c.id = $1 AND (c.user_one_id = $2 OR c.user_two_id = $2)`,
        [chatId, currentUserId],
    );

    if (chat.rows.length === 0)
        return res.status(404).json({ message: "Chat not found" });

    const {
        user_one_id,
        user_two_id,
        user_one_name,
        user_two_name,
        user_one_picture_url,
        user_two_picture_url,
    } = chat.rows[0];

    return res.json({
        currentUser: {
            userId: currentUserId,
            userName:
                currentUserId === user_one_id ? user_one_name : user_two_name,
            userPictureUrl:
                currentUserId === user_one_id
                    ? user_one_picture_url
                    : user_two_picture_url,
        },
        receiverUser: {
            userId: currentUserId === user_one_id ? user_two_id : user_one_id,
            userName:
                currentUserId === user_one_id ? user_two_name : user_one_name,
            userPictureUrl:
                currentUserId === user_one_id
                    ? user_two_picture_url
                    : user_one_picture_url,
        },
    });
});

// delete chat
router.delete("/:chatId", authMiddleware, async (req, res) => {
    const chatId = Number(req.params.chatId);
    const userId = req.user.id;

    if (Number.isNaN(chatId)) {
        return res.status(400).json({ error: "Invalid chat id" });
    }

    try {
        const participants = await pool.query(
            "SELECT user_one_id, user_two_id FROM chats WHERE id = $1",
            [chatId],
        );

        if (!participants.rowCount) {
            return res.status(404).json({ error: "Not found" });
        }

        const { user_one_id, user_two_id } = participants.rows[0];
        if (userId !== user_one_id && userId !== user_two_id) {
            return res.status(403).json({ error: "Forbidden" });
        }

        // delete dependent rows first (avoid FK constraint issues)
        await pool.query("DELETE FROM messages WHERE chat_id = $1", [chatId]);
        await pool.query("DELETE FROM chat_read_status WHERE chat_id = $1", [
            chatId,
        ]);
        await pool.query("DELETE FROM chats WHERE id = $1", [chatId]);

        const io = req.app.get("io");
        const payload = { chatId, removedBy: userId };
        io.to(`user_${user_one_id}`).emit("chat_deleted", payload);
        io.to(`user_${user_two_id}`).emit("chat_deleted", payload);

        return res.status(200).json({ ok: true });
    } catch (err) {
        console.error("Failed to delete chat:", err);
        return res.status(500).json({ error: "Failed to delete chat" });
    }
});

export default router;
