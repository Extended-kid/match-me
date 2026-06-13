import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.js";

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

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

app.get("/users", (req, res) => {
  const users = [
    {
      id: 1,
      name: "Alice",
      profilePictureUrl: null,
      age: 25,
      city: "Tallinn",
    },
    {
      id: 2,
      name: "Bob",
      profilePictureUrl: null,
    age: 30,
      city: "Tallinn",
    },
    {
      id: 3,
      name: "Charlie",
      profilePictureUrl: null,
      age: 35,
      city: "Tallinn",
    },
  ];

  res.json(users);
});

export default app;
