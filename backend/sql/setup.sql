CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    display_name VARCHAR(100),
    age INTEGER,
    city VARCHAR(100),
    gender VARCHAR(50),
    profile_picture_url TEXT,
    about_me TEXT,
    is_complete BOOLEAN DEFAULT false,
    preferred_genders TEXT[] DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS interests (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS user_interests (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    interest_id INTEGER NOT NULL REFERENCES interests(id) ON DELETE CASCADE,
    importance INTEGER NOT NULL CHECK (importance BETWEEN 1 AND 5),
    interest_type VARCHAR(20) NOT NULL DEFAULT 'own',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, interest_id, interest_type),
    CHECK (interest_type IN ('own', 'wanted'))
);

CREATE TABLE IF NOT EXISTS dismissed_pairs (
    id SERIAL PRIMARY KEY,
    user_one_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_two_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_one_id, user_two_id),
    CHECK (user_one_id < user_two_id)
);

CREATE TABLE IF NOT EXISTS connected_pairs (
    id SERIAL PRIMARY KEY,
    user_one_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_two_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_one_id, user_two_id),
    CHECK (user_one_id < user_two_id)
);

CREATE TABLE IF NOT EXISTS connection_requests (
    id SERIAL PRIMARY KEY,
    sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    declined BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (sender_id, receiver_id),
    CHECK (sender_id != receiver_id)
);

CREATE TABLE IF NOT EXISTS chats (
    id SERIAL PRIMARY KEY,
    user_one_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_two_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE (user_one_id, user_two_id),
    CHECK (user_one_id < user_two_id)
);

CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    chat_id INTEGER NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_dismiss_actions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    dismissed_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, dismissed_user_id),
    CHECK(user_id != dismissed_user_id)
);

CREATE TABLE IF NOT EXISTS chat_read_status (
    chat_id INTEGER NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    last_read_message_id INTEGER REFERENCES messages(id) ON DELETE SET NULL,
    PRIMARY KEY (chat_id, user_id)
);

CREATE TABLE IF NOT EXISTS user_locations (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
    latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180)
);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'interests_name_unique'
    ) THEN
        ALTER TABLE interests
        ADD CONSTRAINT interests_name_unique UNIQUE (name);
    END IF;
END $$;

INSERT INTO interests (name, category)
VALUES
    ('Walking 🚶🏿', 'Lifestyle'),
    ('Cooking 🍳', 'Lifestyle'),
    ('Gaming 🎮', 'Entertainment'),
    ('Board Games 🎲', 'Entertainment'),
    ('Movies 🎬', 'Entertainment'),
    ('Music 🎵', 'Entertainment'),
    ('Programming 👾', 'Technology'),
    ('Computers 🖥️', 'Technology'),
    ('Art 🎨', 'Creative'),
    ('Drawing ✏️', 'Creative'),
    ('Sports 🏀', 'Active'),
    ('Fitness 🏋️‍♂️', 'Active'),
    ('Travel ✈️', 'Lifestyle'),
    ('Reading 📖', 'Lifestyle')
ON CONFLICT (name) DO NOTHING;