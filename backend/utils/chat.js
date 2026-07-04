import pool from "../config/db.js";

export async function getChatUsers(chatId) {
    const chatUsers = await pool.query(
        `SELECT user_one_id, user_two_id
        FROM chats
        WHERE id = $1`,
        [chatId],
    );

    if (chatUsers.rows.length === 0) {
        return null;
    }

    return chatUsers.rows[0];
}
