import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
    getRecommendedUserIds,
    isUserRecommended,
} from "../utils/recommendations.js";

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

        const isRecomended = await isUserRecommended(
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

        return res.status(201).json({
            message: `Pairs ${userOneId} and ${userTwoId} created`,
        });
    } catch (error) {
        console.error("Failed to dismiss user:", error);
        return res.status(500).json({
            message: "Failed to dismiss user:",
        });
    }
});

export default router;
