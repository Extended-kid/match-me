import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/auth.js";
import { isUserRecommended } from "../utils/recommendations.js";

const router = express.Router();

// Get public user info by id
router.get("/:userId", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        // In development, allow opening any completed profile by id.
        // This is needed for the temporary profile search before recommendation cards are connected.
        const isDevelopment = process.env.NODE_ENV === "development";

        const canView = await isUserRecommended(currentUserId, targetUserId);

        if (!isDevelopment && !canView && currentUserId !== targetUserId) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const result = await pool.query(
            `SELECT
                users.id,
                profiles.display_name
            FROM users
            JOIN profiles
                ON profiles.user_id = users.id
            WHERE users.id = $1
              AND profiles.is_complete = true`,
            [targetUserId],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const user = result.rows[0];

        return res.json({
            user: {
                id: user.id,
                displayName: user.display_name,
                profileUrl: `/users/${user.id}`,
            },
        });
    } catch (error) {
        console.error("Failed to load user:", error);
        return res.status(500).json({
            message: "Failed to load user",
        });
    }
});

// Get public profile of user by id
router.get("/:userId/profile", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        // In development, allow opening any completed profile by id.
        // This is needed for the temporary profile search before recommendation cards are connected.
        const isDevelopment = process.env.NODE_ENV === "development";

        const canView = await isUserRecommended(currentUserId, targetUserId);

        if (!isDevelopment && !canView && currentUserId !== targetUserId) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const result = await pool.query(
            `SELECT
                user_id AS "userId",
                display_name AS "displayName",
                age,
                city,
                gender,
                profile_picture_url AS "profilePictureUrl",
                about_me AS "aboutMe",
                is_complete AS "isComplete"
            FROM profiles
            WHERE user_id = $1
              AND is_complete = true`,
            [targetUserId],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        return res.json({
            profile: result.rows[0],
        });
    } catch (error) {
        console.error("Failed to load user profile:", error);
        return res.status(500).json({
            message: "Failed to load user profile",
        });
    }
});

// Get user interests by user id
router.get("/:userId/interests", authMiddleware, async (req, res) => {
    try {
        const targetUserId = Number(req.params.userId);
        const result = await pool.query(
            `SELECT interests.name, user_interests.importance
             FROM user_interests
             JOIN interests ON interests.id = user_interests.interest_id
             WHERE user_interests.user_id = $1
               AND user_interests.interest_type = 'own'
             ORDER BY user_interests.importance DESC`,
            [targetUserId],
        );
        return res.json({ interests: result.rows });
    } catch (error) {
        return res.status(500).json({ message: "Failed to load interests" });
    }
});

export default router;
