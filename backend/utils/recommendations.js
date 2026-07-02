import pool from "../config/db.js"

// Helper function for getting recommended user IDs
export async function getRecommendedUserIds(currentUserId) {
    const result = await pool.query(
        `SELECT
            other_user_interests.user_id,
            SUM(my_preferences.importance + other_user_interests.importance) AS score
        FROM user_interests AS my_preferences
        JOIN user_interests AS other_user_interests
            ON other_user_interests.interest_id = my_preferences.interest_id
        JOIN profiles
            ON profiles.user_id = other_user_interests.user_id
        WHERE my_preferences.user_id = $1
          AND my_preferences.interest_type = 'wanted'
          AND other_user_interests.interest_type = 'own'
          AND other_user_interests.user_id != $1
          AND profiles.is_complete = true
        GROUP BY other_user_interests.user_id
        ORDER BY score DESC, other_user_interests.user_id ASC
        LIMIT 10`,
        [currentUserId],
    );

    return result.rows.map((row) => row.user_id);
}

// Helper function to check if a user can view another user's profile
export async function isUserRecommended(currentUserId, targetUserId) {
    // For now: user can view profile only if target user is recommended.
    // Later: recommended OR requested OR connected.

    if (currentUserId === targetUserId) {
        return true;
    }

    const recommendedUserIds = await getRecommendedUserIds(currentUserId);

    return recommendedUserIds.includes(targetUserId);
}