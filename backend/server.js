import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import pool from "./config/db.js";

dotenv.config();

const app = express();

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
];

app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
    }),
);
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

app.get("/api/users", async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT
        users.id,
        profiles.display_name AS name,
        profiles.age,
        profiles.city,
        profiles.profile_picture_url AS "profilePictureUrl"
      FROM users
      JOIN profiles ON profiles.user_id = users.id
      ORDER BY users.id
    `);

        res.json(result.rows);
    } catch (error) {
        console.error("Failed to load users:", error);
        res.status(500).json({ error: "Failed to load users" });
    }
});

export default app;
