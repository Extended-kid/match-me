import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Get all interests of user
router.get("/", authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                interests.id,
                interests.name,
                interests.category,
                user_interests.importance,
                user_interests.interest_type
            FROM user_interests
            JOIN interests ON interests.id = user_interests.interest_id
            WHERE user_interests.user_id = $1
            ORDER BY interests.category, interests.name`,
            [req.user.id],
        );

        return res.json({ interests: result.rows });
    } catch (error) {
        console.error("Failed to load user interests:", error);
        return res.status(500).json({
            message: "Failed to load user interests",
        });
    }
});

// Add new user's interest
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { interestId, importance, interestType } = req.body || {};

        const interestTypeValue = interestType ?? "own";

        if (!interestId) {
            return res.status(400).json({
                message: "Interest id is required",
            });
        }

        const importanceNumber = Number(importance ?? 3);

        if (
            Number.isNaN(importanceNumber) ||
            importanceNumber < 1 ||
            importanceNumber > 5
        ) {
            return res.status(400).json({
                message: "Importance must be between 1 and 5",
            });
        }

        const result = await pool.query(
            `INSERT INTO user_interests (
                user_id,
                interest_id,
                importance,
                interest_type
            )
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (user_id, interest_id, interest_type) DO UPDATE SET
                importance = EXCLUDED.importance
            RETURNING *`,
            [req.user.id, interestId, importanceNumber, interestTypeValue],
        );

        return res.status(201).json({
            userInterest: result.rows[0],
            message: "Interest saved",
        });
    } catch (error) {
        console.error("Failed to save user interest:", error);
        return res.status(500).json({
            message: "Failed to save user interest",
        });
    }
});

// Delete user's interest
router.delete("/:interestId", authMiddleware, async (req, res) => {
    try {
        const { interestId } = req.params;
        const interestType = req.query.type ?? "own";

        if (!["own", "wanted"].includes(interestType)) {
            return res.status(400).json({
                message: "Interest type must be 'own' or 'wanted'",
            });
        }

        const result = await pool.query(
            `DELETE FROM user_interests
            WHERE user_id = $1 
              AND interest_id = $2
              AND interest_type = $3
            RETURNING *`,
            [req.user.id, interestId, interestType],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Interest not found",
            });
        }

        return res.json({
            userInterest: result.rows[0],
            message: "Interest deleted",
        });
    } catch (error) {
        console.error("Failed to delete user interest:", error);
        return res.status(500).json({
            message: "Failed to delete user interest",
        });
    }
});

export default router;
