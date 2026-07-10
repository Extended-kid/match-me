// backend/sql/seed.js
import bcrypt from "bcryptjs";
import pool from "../config/db.js";

const seedUsers = [
    {
        email: "alice@example.com",
        password: "password123",
        profile: {
            display_name: "Alice",
            age: 25,
            city: "London",
            gender: "Female",
            about_me: "Love hiking and coffee.",
            is_complete: true,
        },
        interests: [
            { name: "Cooking 🍳", importance: 5, interest_type: "own" },
            { name: "Reading 📖", importance: 3, interest_type: "own" },
            { name: "Gaming 🎮", importance: 4, interest_type: "own" },
        ],
    },
    {
        email: "bob@example.com",
        password: "password123",
        profile: {
            display_name: "Bob",
            age: 30,
            city: "Manchester",
            gender: "Male",
            about_me: "Big fan of board games.",
            is_complete: true,
        },
        interests: [
            { name: "Board Games 🎲", importance: 5, interest_type: "own" },
            { name: "Reading 📖", importance: 3, interest_type: "own" },
            { name: "Gaming 🎮", importance: 4, interest_type: "own" },
        ],
    },
    {
        email: "carol@example.com",
        password: "password123",
        profile: {
            display_name: "Carol",
            age: 27,
            city: "Bristol",
            gender: "Female",
            about_me: "Artist and gamer.",
            is_complete: true,
        },
        interests: [
            { name: "Art 🎨", importance: 5, interest_type: "own" },
            { name: "Gaming 🎮", importance: 4, interest_type: "own" },
            { name: "Cooking 🍳", importance: 3, interest_type: "own" },
        ],
    },
    {
        email: "dave@example.com",
        password: "password123",
        profile: {
            display_name: "Dave",
            age: 32,
            city: "Edinburgh",
            gender: "Male",
            about_me: "Into fitness and cooking.",
            is_complete: true,
        },
        interests: [
            { name: "Fitness 🏋️‍♂️", importance: 5, interest_type: "own" },
            { name: "Cooking 🍳", importance: 4, interest_type: "own" },
            { name: "Gaming 🎮", importance: 3, interest_type: "own" },
        ],
    },
];

for (const u of seedUsers) {
    const hash = await bcrypt.hash(u.password, 10);

    const { rows } = await pool.query(
        "INSERT INTO users (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING RETURNING id",
        [u.email, hash],
    );

    const userId = rows[0]?.id;
    if (!userId) {
        console.log(`Skipped ${u.email} (already exists)`);
        continue;
    }

    const p = u.profile;
    await pool.query(
        `INSERT INTO profiles (user_id, display_name, age, city, gender, about_me, is_complete)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (user_id) DO NOTHING`,
        [
            userId,
            p.display_name,
            p.age,
            p.city,
            p.gender,
            p.about_me,
            p.is_complete,
        ],
    );

    console.log(`Inserted ${u.email} + profile`);

    for (const interest of u.interests) {
        const { rows: interestRows } = await pool.query(
            "SELECT id FROM interests WHERE name = $1",
            [interest.name],
        );
        const interestId = interestRows[0]?.id;
        if (!interestId) {
            console.log(`Interest not found: ${interest.name}`);
            continue;
        }

        await pool.query(
            `INSERT INTO user_interests (user_id, interest_id, importance, interest_type)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, interest_id, interest_type) DO NOTHING`,
            [userId, interestId, interest.importance, interest.interest_type],
        );
    }
}

await pool.end();
