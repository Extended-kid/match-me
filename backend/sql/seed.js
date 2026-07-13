// backend/sql/seed.js
import bcrypt from "bcryptjs";
import pool from "../config/db.js";

const firstMaleNames = [
    "Aleksander",
    "Andres",
    "Artur",
    "Dmitri",
    "Erik",
    "Hans",
    "Jaan",
    "Jaanus",
    "Karl",
    "Kristjan",
    "Lauri",
    "Madis",
    "Märt",
    "Mihail",
    "Mikk",
    "Oliver",
    "Peeter",
    "Priit",
    "Rauno",
    "Siim",
    "Taavi",
    "Tõnis",
    "Urmas",
    "Vahur",
    "Viljar",
    "Igor",
    "Tiit",
    "Teet",
    "Rasmus",
    "Ilja",
];

const firstFemaleNames = [
    "Anna",
    "Diana",
    "Eliise",
    "Eva",
    "Heleri",
    "Ingrid",
    "Jana",
    "Kadri",
    "Kairi",
    "Katrin",
    "Kristiina",
    "Laura",
    "Liisa",
    "Mari",
    "Marika",
    "Marta",
    "Piret",
    "Riin",
    "Siret",
    "Tiina",
    "Triin",
    "Tuuli",
    "Ülle",
    "Olga",
    "Irina",
    "Maria",
    "Tatjana",
    "Natalja",
];

const lastNames = [
    "Tamm",
    "Saar",
    "Mägi",
    "Kask",
    "Kukk",
    "Lepp",
    "Pärn",
    "Vaher",
    "Kivi",
    "Oja",
    "Järv",
    "Roos",
    "Põld",
    "Nurmik",
    "Kallas",
    "Leppik",
    "Remmel",
    "Sepp",
    "Palo",
    "Rand",
];

const cities = [
    "Tallinn",
    "Tartu",
    "Kiviõli",
    "Jõhvi",
    "Pärnu",
    "Kuressaare",
    "Kärdla",
    "Võru",
    "Paide",
    "Põltsamaa",
    "Jõgeva",
    "Viljandi",
    "Rakvere",
    "Valga",
    "Rapla",
    "Haapsalu",
    "Põlva",
    "Tõrva",
];

// too many gender fluids were created, not anymore :D
function randomGender() {
    const roll = Math.random() * 100;
    if (roll < 47) return "Male";
    if (roll < 94) return "Female";
    return "Non-binary";
}

const allInterests = [
    "Cooking 🍳",
    "Reading 📖",
    "Gaming 🎮",
    "Board Games 🎲",
    "Art 🎨",
    "Fitness 🏋️‍♂️",
    "Music 🎵",
    "Travel ✈️",
    "Sports 🏀",
    "Drawing ✏️",
    "Movies 🎬",
    "Walking 🚶🏿",
    "Programming 👾",
    "Computers 🖥️",
];

function randomFrom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateRandomUsers(count) {
    return Array.from({ length: count }, (_, i) => {
        const gender = randomGender();
        const firstName =
            gender === "Male"
                ? randomFrom(firstMaleNames)
                : gender === "Female"
                  ? randomFrom(firstFemaleNames)
                  : randomFrom([...firstMaleNames, ...firstFemaleNames]);
        const lastName = randomFrom(lastNames);
        const display_name = `${firstName}`;
        const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`;

        // to not get duplicate interests
        const shuffled = [...allInterests].sort(() => Math.random() - 0.5);
        const interests = shuffled.slice(0, randomInt(3, 5)).map((name) => ({
            name,
            importance: randomInt(1, 5),
            interest_type: "own",
        }));

        return {
            email,
            password: "password1234",
            profile: {
                display_name,
                age: randomInt(18, 40),
                city: randomFrom(cities),
                gender,
                about_me: `Hi, I'm ${firstName}!`,
                is_complete: true,
            },
            interests,
        };
    });
}

const seedUsers = [...generateRandomUsers(100)];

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
