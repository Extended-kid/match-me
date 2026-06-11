import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Strict",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
};

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// Register a new user
router.post("/register", async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
        return res.status(400).json({ message: "Please provide all fields" });
    }

    const userExists = await pool.query(
        "SELECT * FROM users WHERE email = $1",
        [email],
    );

    if (userExists.rows.length > 0) {
        return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await pool.query(
        "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email",
        [email, hashedPassword],
    );

    const token = generateToken(newUser.rows[0].id);
    res.cookie("token", token, cookieOptions);
    res.status(201).json({
        user: newUser.rows[0],
        message: "User registered successfully",
    });
});

// Login user
router.post("/login", async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
        return res.status(400).json({ message: "Please provide all fields" });
    }

    const user = await pool.query("SELECT * FROM users WHERE email = $1", [
        email,
    ]);

    if (user.rows.length === 0) {
        return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.rows[0].password);

    if (!isMatch) {
        return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user.rows[0].id);
    res.cookie("token", token, cookieOptions);
    res.json({ user: user.rows[0], message: "User logged in successfully" });
});

// Me route to get current user info
router.get("/me", authMiddleware, async (req, res) => {
    res.json({ user: req.user || null });
});

// Logout user
router.post("/logout", (req, res) => {
    res.clearCookie("token", cookieOptions);
    res.json({ message: "User logged out successfully" });
});