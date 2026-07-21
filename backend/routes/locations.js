import express from "express";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;

        const result = await pool.query(
            `SELECT 
                user_id AS "userId",
                name,
                latitude,
                longitude
            FROM user_locations
            WHERE user_id = $1`,
            [currentUserId],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Location not found",
            });
        }

        const location = result.rows[0];

        return res.json({
            location,
        });
    } catch (error) {
        console.error("Failed to get location:", error);
        return res.status(500).json({
            message: "Failed to get location:",
        });
    }
});

router.put("/", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;

        const { name, longitude, latitude } = req.body || {};

        if (
            typeof name !== "string" ||
            name.trim() === "" ||
            longitude === "" ||
            latitude === "" ||
            longitude == null ||
            latitude == null
        ) {
            return res.status(400).json({
                message: "Location data is required",
            });
        }

        const longitudeAsNumber = Number(longitude);
        const latitudeAsNumber = Number(latitude);

        if (
            Number.isNaN(longitudeAsNumber) ||
            Number.isNaN(latitudeAsNumber) ||
            longitudeAsNumber < -180 ||
            longitudeAsNumber > 180 ||
            latitudeAsNumber < -90 ||
            latitudeAsNumber > 90
        ) {
            return res.status(400).json({
                message: "Invalid coordinates",
            });
        }

        const result = await pool.query(
            `INSERT INTO user_locations (
                user_id,
                name,
                latitude,
                longitude
            )
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (user_id)
            DO UPDATE SET
                name = EXCLUDED.name,
                latitude = EXCLUDED.latitude,
                longitude = EXCLUDED.longitude
            RETURNING
                user_id AS "userId",
                name,
                latitude,
                longitude`,
            [currentUserId, name.trim(), latitudeAsNumber, longitudeAsNumber],
        );

        return res.status(200).json({
            location: result.rows[0],
            message: "Location successfully added",
        });
    } catch (error) {
        console.error("Failed to add location:", error);
        return res.status(500).json({
            message: "Failed to add location:",
        });
    }
});

export default router;
