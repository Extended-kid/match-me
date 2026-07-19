import pool from "../config/db.js";
import {
    getIncomingRequestUserIds,
    getOutgoingRequestUserIds,
    areUsersConnected,
} from "./connections.js";
import { getRecommendedUserIds } from "./recommendations.js";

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
                is_complete AS "isComplete",
                preferred_genders AS "preferredGenders"
            FROM profiles
            WHERE user_id = $1
              AND is_complete = true`,
        [userId],
    );
}

export async function getUserInfoById(userId) {
    return pool.query(
        `SELECT
                users.id,
                profiles.display_name AS "displayName",
                profiles.profile_picture_url AS "profilePictureUrl"
            FROM users
            JOIN profiles
                ON profiles.user_id = users.id
            WHERE users.id = $1
              AND profiles.is_complete = true`,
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

// Helper function to get user relationship status by ID
export async function getUserRelationshipById(ownUserId, targetUserId) {
    if (targetUserId === ownUserId) return "own";

    if (await areUsersConnected(ownUserId, targetUserId)) return "connected";

    const outgoingRequestUserIds = await getOutgoingRequestUserIds(ownUserId);
    const incomingRequestUserIds = await getIncomingRequestUserIds(ownUserId);

    if (outgoingRequestUserIds.includes(targetUserId)) {
        return "request_sent";
    }
    if (incomingRequestUserIds.includes(targetUserId)) {
        return "request_received";
    }

    const recommendedUserIds = await getRecommendedUserIds(ownUserId);

    if (recommendedUserIds.includes(targetUserId)) {
        return "recommended";
    }

    return "none";
}
