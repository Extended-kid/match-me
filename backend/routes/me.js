import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
    getUserProfileById,
    getUserInfoById,
} from "../utils/user.js";
const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
    try {
        const currentUser = req.user.id;

        const result = await getUserInfoById(currentUser);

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

router.get("/profile", authMiddleware, async (req, res) => {
    try {
        const currentUser = req.user.id;

        const result = await getUserProfileById(currentUser);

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

router.get("/bio", authMiddleware, async (req, res) => {
    try {
        const currentUser = req.user.id;

        const result = await getUserProfileById(currentUser);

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

export default router;
