import pool from "../config/db.js";

// Helper function for getting incoming request sender IDs
export async function getIncomingRequestUserIds(currentUserId) {
    const requests = await pool.query(
        `SELECT sender_id
         FROM connection_requests
         WHERE receiver_id = $1
         AND declined = false`,
        [currentUserId],
    );

    return requests.rows.map((row) => row.sender_id);
}

// Helper function for getting outgoing request receiver IDs
export async function getOutgoingRequestUserIds(currentUserId) {
    const requests = await pool.query(
        `SELECT receiver_id
         FROM connection_requests
         WHERE sender_id = $1
         AND declined = false`,
        [currentUserId],
    );

    return requests.rows.map((row) => row.receiver_id);
}

// Helper function for checking if users are connected
export async function areUsersConnected(userAId, userBId) {
    const userOneId = Math.min(userAId, userBId);
    const userTwoId = Math.max(userAId, userBId);

    const result = await pool.query(
        `SELECT id
         FROM connected_pairs
         WHERE user_one_id = $1
         AND user_two_id = $2`,
        [userOneId, userTwoId],
    );

    return result.rows.length > 0;
}

// Helper function for getting incoming requests for UI
export async function getIncomingRequests(currentUserId) {
    const requests = await pool.query(
        `SELECT
            id,
            sender_id AS "userId",
            declined
         FROM connection_requests
         WHERE receiver_id = $1
           AND declined = false`,
        [currentUserId],
    );

    return requests.rows;
}

// Helper function for getting outgoing requests for UI
export async function getOutgoingRequests(currentUserId) {
    const requests = await pool.query(
        `SELECT
            id,
            receiver_id AS "userId",
            declined
         FROM connection_requests
         WHERE sender_id = $1`,
        [currentUserId],
    );

    return requests.rows;
}

export async function getRequestIdByUserIds(userAId, userBId) {
    const request = await pool.query(
        `SELECT id
         FROM connection_requests
         WHERE (
            sender_id = $1 AND receiver_id = $2
         ) OR (
            sender_id = $2 AND receiver_id = $1
         )
         LIMIT 1`,
        [userAId, userBId],
    );

    if (request.rows.length === 0) {
        return null;
    }

    return request.rows[0].id;
}

export function updateConnectionRequests(io, senderUserId, receiverUserId) {
    console.log("Emitting connection update:", senderUserId, receiverUserId);

    io.to(`user_${senderUserId}`)
        .to(`user_${receiverUserId}`)
        .emit("connection_requests_updated");
}
