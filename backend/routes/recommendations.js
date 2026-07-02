import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT DISTINCT other.user_id
            FROM user_interests AS me
            JOIN user_interests AS other
                ON other.interest_id = me.interest_id
            JOIN profiles
                ON profiles.user_id = other.user_id
            WHERE me.user_id = $1
              AND me.interest_type = 'wanted'
              AND other.interest_type = 'own'
              AND other.user_id != $1
              AND profiles.is_complete = true
            LIMIT 10`,
            [req.user.id],
        );

        return res.json({
            userIds: result.rows.map((row) => row.user_id),
        });
    } catch (error) {
        console.error("Failed to load recommendations:", error);
        return res.status(500).json({
            message: "Failed to load recommendations",
        });
    }
});

export default router;
