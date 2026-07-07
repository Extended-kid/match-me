import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
    getRecommendedUserIds,
    isUserRecommended,
} from "../utils/recommendations.js";
import { getUserInterestsById, getUserProfileById } from "../utils/user.js";
import pool from "../config/db.js";

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
    try {
        const userIds = await getRecommendedUserIds(req.user.id);

        return res.json({ userIds });
    } catch (error) {
        console.error("Failed to load recommendations:", error);
        return res.status(500).json({
            message: "Failed to load recommendations",
        });
    }
});

// Dismiss recommended user
router.post("/:userId/dismiss", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        if (Number.isNaN(targetUserId)) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        if (currentUserId === targetUserId) {
            return res.status(400).json({
                message: "You cannot dismiss yourself",
            });
        }

        const isRecommended = await isUserRecommended(
            currentUserId,
            targetUserId,
        );

        if (!isRecommended) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const userOneId = Math.min(currentUserId, targetUserId);
        const userTwoId = Math.max(currentUserId, targetUserId);

        await pool.query(
            `INSERT INTO dismissed_pairs (
                user_one_id,
                user_two_id
            )
            VALUES ($1, $2)
            ON CONFLICT (user_one_id, user_two_id) DO NOTHING
            `,
            [userOneId, userTwoId],
        );

        await pool.query(
            `INSERT INTO user_dismiss_actions (
                user_id,
                dismissed_user_id
            )
            VALUES ($1, $2)
            ON CONFLICT (user_id, dismissed_user_id) DO NOTHING
            `,
            [currentUserId, targetUserId],
        );

        return res.status(201).json({
            message: `${userTwoId} dismissed`,
        });
    } catch (error) {
        console.error("Failed to dismiss user:", error);
        return res.status(500).json({
            message: "Failed to dismiss user:",
        });
    }
});

// Get all dissmised users for specific user
router.get("/dismissed", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT dismissed_user_id
        FROM user_dismiss_actions
        WHERE user_id = $1`,
            [userId],
        );

        return res.json({ dismissedUsers: result.rows });
    } catch (error) {
        console.error("Failed to load dismissed users:", error);
        return res.status(500).json({
            message: "Failed to load dismissed users",
        });
    }
});

router.get("/:userId/card", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        // Implementation for fetching recommendation card data
        const canView = await isUserRecommended(currentUserId, targetUserId);

        if (!canView && currentUserId !== targetUserId) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const profileResult = await getUserProfileById(targetUserId);

        if (profileResult.rows.length === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const interestsResult = await getUserInterestsById(targetUserId);

        if (interestsResult.rows.length === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        return res.json({
            profile: profileResult.rows[0],
            interests: interestsResult.rows,
        });
    } catch (error) {
        console.error("Failed to fetch recommendation card:", error);
        return res.status(500).json({
            message: "Failed to fetch recommendation card",
        });
    }
});

export default router;
