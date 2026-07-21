import pool from "../config/db.js";
import {
    areUsersConnected,
    getIncomingRequestUserIds,
    getOutgoingRequestUserIds,
} from "./connections.js";

// Helper function for getting recommended user IDs
export async function getRecommendedUserIds(currentUserId) {
    const result = await pool.query(
        `SELECT
            other.user_id,
            SUM(me.importance + other.importance) AS score
        FROM user_interests AS me
        JOIN user_interests AS other
            ON other.interest_id = me.interest_id
        JOIN profiles
            ON profiles.user_id = other.user_id
        WHERE me.user_id = $1
            AND me.interest_type = 'wanted'
            AND other.interest_type = 'own'
            AND other.user_id != $1
            AND profiles.is_complete = true
            AND NOT EXISTS (
                SELECT 1
                FROM dismissed_pairs AS dismissed
                WHERE dismissed.user_one_id = LEAST($1, other.user_id)
                AND dismissed.user_two_id = GREATEST($1, other.user_id)
            )
            AND NOT EXISTS (
                SELECT 1
                FROM connected_pairs AS connected
                WHERE connected.user_one_id = LEAST($1, other.user_id)
                AND connected.user_two_id = GREATEST($1, other.user_id)
            )
            AND (
                (SELECT array_length(preferred_genders, 1) FROM profiles AS current_profile WHERE current_profile.user_id = $1) IS NULL
                OR profiles.gender = ANY(
                    ARRAY(SELECT unnest(preferred_genders) FROM profiles AS current_profile WHERE current_profile.user_id = $1)
                )
            )
        GROUP BY other.user_id
        HAVING SUM(me.importance + other.importance) > 5
        ORDER BY score DESC, other.user_id ASC
        LIMIT 10`,
        [currentUserId],
    );

    return result.rows.map((row) => row.user_id);
}

// Helper function to check if a user can view another user's profile (kind of deprecated)
export async function isUserRecommended(currentUserId, targetUserId) {
    // For now: user can view profile only if target user is recommended.
    // Later: recommended OR requested OR connected.

    if (currentUserId === targetUserId) {
        return true;
    }

    const recommendedUserIds = await getRecommendedUserIds(currentUserId);

    return recommendedUserIds.includes(targetUserId);
}

// Helper function to check if a user can view another user's profile
export async function canViewProfile(currentUserId, targetUserId) {
    if (currentUserId === targetUserId) {
        return true;
    }

    const [recommendedIds, connected, incomingIds, outgoingIds] =
        await Promise.all([
            getRecommendedUserIds(currentUserId),
            areUsersConnected(currentUserId, targetUserId),
            getIncomingRequestUserIds(currentUserId),
            getOutgoingRequestUserIds(currentUserId),
        ]);

    return (
        recommendedIds.includes(targetUserId) ||
        connected ||
        incomingIds.includes(targetUserId) ||
        outgoingIds.includes(targetUserId)
    );
}
