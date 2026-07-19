import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/auth.js";
import { canViewProfile } from "../utils/recommendations.js";
import {
    getUserInterestsById,
    getUserProfileById,
    getUserRelationshipById,
    getUserInfoById,
} from "../utils/user.js";
import { getRequestIdByUserIds } from "../utils/connections.js";
const router = express.Router();

// Get public user info by id
router.get("/:userId", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        // In development, allow opening any completed profile by id.
        // This is needed for the temporary profile search before recommendation cards are connected.
        const isDevelopment = process.env.NODE_ENV === "development";

        const canView = await canViewProfile(currentUserId, targetUserId);

        if (!isDevelopment && !canView && currentUserId !== targetUserId) {
            return res.status(404).json({
                message: "Have no access",
            });
        }

        const result = await getUserInfoById(targetUserId);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const user = result.rows[0];

        return res.json({
            user: {
                id: user.id,
                displayName: user.displayName,
                profilePictureUrl: user.profilePictureUrl,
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

        const canView = await canViewProfile(currentUserId, targetUserId);

        if (!isDevelopment && !canView && currentUserId !== targetUserId) {
            return res.status(404).json({
                message: "Have no access",
            });
        }

        const result = await getUserProfileById(targetUserId);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const profile = result.rows[0];

        return res.json({
            profile: {
                id: profile.userId,
                aboutMe: profile.aboutMe,
            },
        });
    } catch (error) {
        console.error("Failed to load user profile:", error);
        return res.status(500).json({
            message: "Failed to load user profile",
        });
    }
});

router.get("/:userId/bio", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        const canView = await canViewProfile(currentUserId, targetUserId);

        if (!canView && currentUserId !== targetUserId) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const result = await getUserProfileById(targetUserId);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const bio = result.rows[0];

        return res.json({
            bio: {
                id: bio.userId,
                age: bio.age,
                city: bio.city,
                gender: bio.gender,
                preferredGenders: bio.preferredGenders,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: "Failed to load bio" });
    }
});

// Get user interests by user id
router.get("/:userId/interests", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        const canView = await canViewProfile(currentUserId, targetUserId);

        if (!canView && currentUserId !== targetUserId) {
            return res.status(404).json({
                message: "User not found",
            });
        }
        const result = await getUserInterestsById(targetUserId);
        return res.json({ interests: result.rows });
    } catch (error) {
        return res.status(500).json({ message: "Failed to load interests" });
    }
});

// Get user card
router.get("/:userId/card", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = Number(req.params.userId);

        // Implementation for fetching recommendation card data
        const canView = await canViewProfile(currentUserId, targetUserId);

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

        const matchingInterestsResult = await pool.query(
            `SELECT
        ui.id,
        i.name,
        i.category,
        ui.importance,
        ui.interest_type
    FROM user_interests AS ui
    JOIN interests AS i ON i.id = ui.interest_id
    WHERE ui.user_id = $1
        AND ui.interest_type = 'own'
        AND ui.interest_id IN (
            SELECT interest_id FROM user_interests
            WHERE user_id = $2 AND interest_type = 'wanted'
        )`,
            [targetUserId, currentUserId],
        );

        if (interestsResult.rows.length === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const relationshipStatus = await getUserRelationshipById(
            currentUserId,
            targetUserId,
        );

        let requestId = null;

        //If a request between users
        if (["request_sent", "request_received"].includes(relationshipStatus)) {
            requestId = await getRequestIdByUserIds(
                currentUserId,
                targetUserId,
            );
        }

        return res.json({
            profile: profileResult.rows[0],
            interests: interestsResult.rows,
            matchingInterests: matchingInterestsResult.rows, // filtered — for card
            relationshipStatus,
            requestId,
        });
    } catch (error) {
        console.error("Failed to fetch recommendation card:", error);
        return res.status(500).json({
            message: "Failed to fetch recommendation card",
        });
    }
});

export default router;
