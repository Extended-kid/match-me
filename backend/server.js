import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";

import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import userInterestsRoutes from "./routes/userInterests.js";
import interestsRoutes from "./routes/interests.js";
import recommendationsRoutes from "./routes/recommendations.js";
import connectionsRoutes from "./routes/connections.js";
import usersRoutes from "./routes/users.js";
import chatsRoutes from "./routes/chats.js";

dotenv.config();

const app = express();

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
];

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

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
app.use("/api/interests", interestsRoutes);
app.use("/api/me/interests", userInterestsRoutes);
app.use("/api/recommendations", recommendationsRoutes);
app.use("/api/connections", connectionsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/chats", chatsRoutes);

const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

const io = new Server(server, {
    cors: {
        origin: CLIENT_URL,
        credentials: true,
    },
});

io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("join_user", (userId) => {
        socket.join(`user_${userId}`);
        console.log(`Socket ${socket.id} joined user_${userId}`);
    });

    socket.on("join_chat", (chatId) => {
        socket.join(`chat_${chatId}`);
        console.log(`Socket ${socket.id} joined chat_${chatId}`);
    });

    socket.on("leave_chat", (chatId) => {
        socket.leave(`chat_${chatId}`);
        console.log(`Socket ${socket.id} left chat_${chatId}`);
    });

    socket.on("disconnect", () => {
        console.log("Socket disconnected:", socket.id);
    });
});

app.set("io", io);

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

export default app;
