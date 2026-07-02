import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// Get all interests
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, name, category
            FROM interests
            ORDER BY category, name
        `);

        return res.json(result.rows);
    } catch (error) {
        console.error("Failed to load interests:", error);
        return res.status(500).json({
            message: "Failed to load interests",
        });
    }
});

// Add new interest
router.post("/", async (req, res) => {
    try {
        const { name, category } = req.body || {};

        if (!name) {
            return res.status(400).json({ message: "Name is required" });
        }

        const normalizedName = name.trim().toLowerCase();
        const normalizedCategory = category
            ? category.trim().toLowerCase()
            : null;

        await pool.query(
            `INSERT INTO interests (
                name,
                category
            )
            VALUES ($1, $2)
            ON CONFLICT (name) DO NOTHING
            RETURNING *`,
            [normalizedName, normalizedCategory ?? null],
        );

        return res.status(201).json({ message: `${name} succesfully added` });
    } catch (error) {
        console.error("Failed to add interest:", error);
        return res.status(500).json({
            message: "Failed to add interest",
        });
    }
});

export default router;
