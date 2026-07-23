import pool from "../config/db.js";
import {
    areUsersConnected,
    getIncomingRequestUserIds,
    getOutgoingRequestUserIds,
} from "./connections.js";

// Helper function for getting recommended candidates based on shared interests and other criteria
export async function getRecommendedCandidates(currentUserId) {
    const result = await pool.query(
        `SELECT
            other.user_id AS "userId",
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
        ORDER BY score DESC, other.user_id ASC`,
        [currentUserId],
    );

    return result.rows.map((row) => {
        return {
            userId: row.userId,
            score: Number(row.score),
        };
    });
}

// Helper function to get candidates with distance from the current user
export async function getCandidatesWithDistance(currentUserId) {
    const candidates = await getRecommendedCandidates(currentUserId);

    const candidatesUserIds = candidates.map((candidate) => candidate.userId);

    const allUserIds = [...candidatesUserIds, currentUserId];

    const locationsResult = await pool.query(
        `SELECT
            user_id AS "userId",
            latitude,
            longitude
        FROM user_locations
        WHERE user_id = ANY($1::int[])`,
        [allUserIds],
    );

    const currentUserLocation = locationsResult.rows.find(
        (location) => location.userId === currentUserId,
    );

    if (!currentUserLocation) {
        throw new Error("Current user location not found");
    }

    const candidateLocations = new Map(
        locationsResult.rows
            .filter((location) => location.userId !== currentUserId)
            .map((location) => [location.userId, location]),
    );

    return candidates
        .map((candidate) => {
            const candidateLocation = candidateLocations.get(candidate.userId);

            if (!candidateLocation) {
                return null;
            }

            const distanceToCurrentUser = calculateDistanceInKilometers(
                currentUserLocation,
                candidateLocation,
            );

            return {
                userId: candidate.userId,
                distanceToCurrentUser,
                score: candidate.score,
            };
        })
        .filter((candidate) => candidate !== null);
}

// Helper function to filter candidates based on distance
async function getFilteredCandidatesByDistance(currentUserId, distance) {
    const candidates = await getCandidatesWithDistance(currentUserId);

    const filteredCandidates = candidates.filter(
        (candidate) => candidate.distanceToCurrentUser < distance,
    );

    return filteredCandidates;
}

// Helper function to limit candidates
async function getCandidatesFilteredAndLimited(currentUserId, distance, limit) {
    const candidates = await getFilteredCandidatesByDistance(
        currentUserId,
        distance,
    );

    const limitedCandidates = candidates.slice(0, limit);

    return limitedCandidates;
}

// General function to get recommended users.
// New filtering options can be added later.
export async function getRecommendedUserIdsGeneral(
    currentUserId,
    distance,
    limit,
) {
    if (typeof limit !== "number" || limit < 0) {
        throw new Error("Limit must be a non-negative number");
    }

    if (typeof distance !== "number" || distance < 0) {
        throw new Error("Distance must be a non-negative number");
    }

    const candidates = await getCandidatesFilteredAndLimited(
        currentUserId,
        distance,
        limit,
    );

    return candidates.map((candidate) => candidate.userId);
}

// Helper function to calculate distance between locations
function calculateDistanceInKilometers(firstLocation, secondLocation) {
    const earthRadiusInKilometers = 6371;

    const latitudeDifference = degreesToRadians(
        secondLocation.latitude - firstLocation.latitude,
    );

    const longitudeDifference = degreesToRadians(
        secondLocation.longitude - firstLocation.longitude,
    );

    const firstLatitudeInRadians = degreesToRadians(firstLocation.latitude);

    const secondLatitudeInRadians = degreesToRadians(secondLocation.latitude);

    const haversineValue =
        Math.sin(latitudeDifference / 2) ** 2 +
        Math.cos(firstLatitudeInRadians) *
            Math.cos(secondLatitudeInRadians) *
            Math.sin(longitudeDifference / 2) ** 2;

    const angularDistance =
        2 *
        Math.atan2(Math.sqrt(haversineValue), Math.sqrt(1 - haversineValue));

    return earthRadiusInKilometers * angularDistance;
}

function degreesToRadians(degrees) {
    return degrees * (Math.PI / 180);
}

// Helper function to get recommended user IDs for a given user
export async function getRecommendedUserIds(currentUserId) {
    const recommendedCandidates = await getRecommendedCandidates(currentUserId);

    return recommendedCandidates.map((candidate) => candidate.userId);
}

// Helper function to check if a user can view another user's profile
// Kind of deprecated
export async function isUserRecommended(currentUserId, targetUserId) {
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
