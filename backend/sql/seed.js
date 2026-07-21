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

const cityCoordinates = {
    Tallinn: {
        latitude: 59.437,
        longitude: 24.7536,
    },
    Tartu: {
        latitude: 58.3776,
        longitude: 26.729,
    },
    Kiviõli: {
        latitude: 59.3531,
        longitude: 26.9711,
    },
    Jõhvi: {
        latitude: 59.3592,
        longitude: 27.4211,
    },
    Pärnu: {
        latitude: 58.3859,
        longitude: 24.4971,
    },
    Kuressaare: {
        latitude: 58.2528,
        longitude: 22.4854,
    },
    Kärdla: {
        latitude: 58.9978,
        longitude: 22.7492,
    },
    Võru: {
        latitude: 57.8442,
        longitude: 27.0195,
    },
    Paide: {
        latitude: 58.8856,
        longitude: 25.5572,
    },
    Põltsamaa: {
        latitude: 58.6525,
        longitude: 25.9706,
    },
    Jõgeva: {
        latitude: 58.7467,
        longitude: 26.3939,
    },
    Viljandi: {
        latitude: 58.3639,
        longitude: 25.59,
    },
    Rakvere: {
        latitude: 59.3464,
        longitude: 26.3558,
    },
    Valga: {
        latitude: 57.7778,
        longitude: 26.0473,
    },
    Rapla: {
        latitude: 59.0072,
        longitude: 24.7928,
    },
    Haapsalu: {
        latitude: 58.9431,
        longitude: 23.5414,
    },
    Põlva: {
        latitude: 58.0603,
        longitude: 27.0694,
    },
    Tõrva: {
        latitude: 58.0028,
        longitude: 25.935,
    },
};

// too many gender fluids were created, not anymore :D
function randomGender() {
    const roll = Math.random() * 100;

    if (roll < 47) {
        return "Male";
    }

    if (roll < 94) {
        return "Female";
    }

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

function randomFrom(array) {
    return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateLocation(city) {
    const cityLocation = cityCoordinates[city];

    if (!cityLocation) {
        throw new Error(`Coordinates not found for city: ${city}`);
    }

    const latitudeOffset = (Math.random() - 0.5) * 0.08;
    const longitudeOffset = (Math.random() - 0.5) * 0.12;

    return {
        latitude: cityLocation.latitude + latitudeOffset,
        longitude: cityLocation.longitude + longitudeOffset,
    };
}

function generateRandomUsers(count) {
    return Array.from({ length: count }, (_, index) => {
        const gender = randomGender();

        const firstName =
            gender === "Male"
                ? randomFrom(firstMaleNames)
                : gender === "Female"
                  ? randomFrom(firstFemaleNames)
                  : randomFrom([...firstMaleNames, ...firstFemaleNames]);

        const lastName = randomFrom(lastNames);
        const city = randomFrom(cities);
        const location = generateLocation(city);

        const displayName = firstName;

        const email =
            `${firstName.toLowerCase()}.` +
            `${lastName.toLowerCase()}${index}@example.com`;

        // To avoid duplicate interests for one user
        const shuffledInterests = [...allInterests].sort(
            () => Math.random() - 0.5,
        );

        const interests = shuffledInterests
            .slice(0, randomInt(3, 5))
            .map((name) => ({
                name,
                importance: randomInt(1, 5),
                interestType: "own",
            }));

        return {
            email,
            password: "password1234",
            profile: {
                displayName,
                age: randomInt(18, 40),
                city,
                gender,
                aboutMe: `Hi, I'm ${firstName}!`,
                isComplete: true,
            },
            location,
            interests,
        };
    });
}

async function deleteOldSeedUsers() {
    const result = await pool.query(
        `DELETE FROM users
         WHERE email LIKE '%@example.com'`,
    );

    console.log(`Deleted ${result.rowCount} old seed users`);
}

async function insertUser(user) {
    const passwordHash = await bcrypt.hash(user.password, 10);

    const result = await pool.query(
        `INSERT INTO users (
            email,
            password_hash
        )
        VALUES ($1, $2)
        RETURNING id`,
        [user.email, passwordHash],
    );

    return result.rows[0].id;
}

async function insertProfile(userId, profile) {
    await pool.query(
        `INSERT INTO profiles (
            user_id,
            display_name,
            age,
            city,
            gender,
            about_me,
            is_complete
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
            userId,
            profile.displayName,
            profile.age,
            profile.city,
            profile.gender,
            profile.aboutMe,
            profile.isComplete,
        ],
    );
}

async function insertLocation(userId, location, city) {
    await pool.query(
        `INSERT INTO user_locations (
            user_id,
            name,
            latitude,
            longitude
        )
        VALUES ($1, $2, $3, $4)`,
        [userId, city, location.latitude, location.longitude],
    );
}

async function insertInterests(userId, interests) {
    for (const interest of interests) {
        const interestResult = await pool.query(
            `SELECT id
             FROM interests
             WHERE name = $1`,
            [interest.name],
        );

        const interestId = interestResult.rows[0]?.id;

        if (!interestId) {
            console.log(`Interest not found: ${interest.name}`);
            continue;
        }

        await pool.query(
            `INSERT INTO user_interests (
                user_id,
                interest_id,
                importance,
                interest_type
            )
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (
                user_id,
                interest_id,
                interest_type
            )
            DO NOTHING`,
            [userId, interestId, interest.importance, interest.interestType],
        );
    }
}

async function seedDatabase() {
    try {
        await pool.query("BEGIN");

        await deleteOldSeedUsers();

        const seedUsers = generateRandomUsers(100);

        for (const user of seedUsers) {
            const userId = await insertUser(user);

            await insertProfile(userId, user.profile);
            await insertLocation(userId, user.location, user.profile.city);
            await insertInterests(userId, user.interests);

            console.log(
                `Inserted ${user.email} + profile + location + interests`,
            );
        }

        await pool.query("COMMIT");

        console.log("Database seed completed successfully");
    } catch (error) {
        await pool.query("ROLLBACK");

        console.error("Database seed failed:", error);

        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

await seedDatabase();
