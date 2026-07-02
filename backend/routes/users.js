import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Get public user info by id
router.get("/:userId", authMiddleware, async (req, res) => {
    try {
        const { userId } = req.params;

        const result = await pool.query(
            `SELECT
                users.id,
                profiles.display_name
            FROM users
            JOIN profiles
                ON profiles.user_id = users.id
            WHERE users.id = $1
              AND profiles.is_complete = true`,
            [userId],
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

export default router;
