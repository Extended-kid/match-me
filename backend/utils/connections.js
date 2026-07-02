import pool from "../config/db.js";

// Helper function for getting incoming request sender IDs
export async function getIncomingRequestUserIds(currentUserId) {
    const requests = await pool.query(
        `SELECT sender_id
         FROM connection_requests
         WHERE receiver_id = $1
         AND declined = false`,
        [currentUserId]
    );

    return requests.rows.map((row) => row.sender_id);
}