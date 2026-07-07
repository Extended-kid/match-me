import pool from "../config/db.js";

// Helper function to get user profile by ID
export async function getUserProfileById(userId) {
    return pool.query(
        `SELECT
                user_id AS "userId",
                display_name AS "displayName",
                age,
                city,
                gender,
                profile_picture_url AS "profilePictureUrl",
                about_me AS "aboutMe",
                is_complete AS "isComplete"
            FROM profiles
            WHERE user_id = $1
              AND is_complete = true`,
            [userId],
        );
}

// Helper function to get user interests by ID
export async function getUserInterestsById(userId) {
    return pool.query(
            `SELECT 
                interests.name, 
                user_interests.importance
            FROM user_interests
            JOIN interests 
                ON interests.id = user_interests.interest_id
            WHERE user_interests.user_id = $1
               AND user_interests.interest_type = 'own'
            ORDER BY user_interests.importance DESC`,
            [userId],
        );
}