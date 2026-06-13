import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Get current user profile
router.get("/", authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                users.id,
                users.email,
                profiles.display_name AS name,
                profiles.age,
                profiles.city,
                profiles.profile_picture_url AS "profilePictureUrl",
                profiles.about_me AS "aboutMe",
                profiles.is_complete AS "isComplete"
            FROM users
            LEFT JOIN profiles ON profiles.user_id = users.id
            WHERE users.id = $1`,
            [req.user.id],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.json({ profile: result.rows[0] });
    } catch (error) {
        console.error("Failed to load profile:", error);
        return res.status(500).json({ message: "Failed to load profile" });
    }
});

// Update current user profile
router.put("/", authMiddleware, async (req, res) => {
    try {
        const { name, age, city, profilePictureUrl, aboutMe } = req.body || {};

        if (!name) {
            return res.status(400).json({ message: "Name is required" });
        }

        await pool.query(
            `INSERT INTO profiles (
                user_id,
                display_name,
                age,
                city,
                profile_picture_url,
                about_me,
                is_complete
             )
             VALUES ($1, $2, $3, $4, $5, $6, true)
             ON CONFLICT (user_id) DO UPDATE SET
                display_name = EXCLUDED.display_name,
                age = EXCLUDED.age,
                city = EXCLUDED.city,
                profile_picture_url = EXCLUDED.profile_picture_url,
                about_me = EXCLUDED.about_me,
                is_complete = true`,
            [
                req.user.id,
                name,
                age ?? null,
                city ?? null,
                profilePictureUrl ?? null,
                aboutMe ?? null,
            ],
        );

        const updated = await pool.query(
            `SELECT
                users.id,
                users.email,
                profiles.display_name AS name,
                profiles.age,
                profiles.city,
                profiles.profile_picture_url AS "profilePictureUrl",
                profiles.about_me AS "aboutMe",
                profiles.is_complete AS "isComplete"
            FROM users
            LEFT JOIN profiles ON profiles.user_id = users.id
            WHERE users.id = $1`,
            [req.user.id],
        );

        return res.json({ profile: updated.rows[0] });
    } catch (error) {
        console.error("Failed to update profile:", error);
        return res.status(500).json({ message: "Failed to update profile" });
    }
});

export default router;
