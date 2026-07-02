import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Helper function for getting recommended user IDs
async function getRecommendedUserIds(currentUserId) {
    const result = await pool.query(
        `SELECT
            other_user_interests.user_id,
            SUM(my_preferences.importance + other_user_interests.importance) AS score
        FROM user_interests AS my_preferences
        JOIN user_interests AS other_user_interests
            ON other_user_interests.interest_id = my_preferences.interest_id
        JOIN profiles
            ON profiles.user_id = other_user_interests.user_id
        WHERE my_preferences.user_id = $1
          AND my_preferences.interest_type = 'wanted'
          AND other_user_interests.interest_type = 'own'
          AND other_user_interests.user_id != $1
          AND profiles.is_complete = true
        GROUP BY other_user_interests.user_id
        ORDER BY score DESC, other_user_interests.user_id ASC
        LIMIT 10`,
        [currentUserId],
    );

    return result.rows.map((row) => row.user_id);
}

// Helper function
async function canViewUserProfile(currentUserId, targetUserId) {
    // For now: user can view profile only if target user is recommended.
    // Later: recommended OR requested OR connected.

    if (currentUserId === targetUserId) {
        return true;
    }

    const recommendedUserIds = await getRecommendedUserIds(currentUserId);

    return recommendedUserIds.includes(targetUserId);
}

// Get public user info by id
router.get("/:userId", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        const canView = await canViewUserProfile(currentUserId, targetUserId);

        if (!canView) {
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

        const canView = await canViewUserProfile(currentUserId, targetUserId);

        if (!canView) {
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

export default router;
