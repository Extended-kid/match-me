import { use } from "react";
import { API_URL } from "../api";

export async function sendConnectionRequest(userId: number) {
    try {
        const response = await fetch(
            `${API_URL}/connections/request/${userId}`,
            {
                method: "POST",
                credentials: "include",
            },
        );

        if (!response.ok) {
            throw new Error("Failed to send request");
        }

        return response.json();
    } catch (error) {
        console.error(`Error sending request to user ID ${userId}:`, error);
    }
}

export async function deleteConnectionRequest(requestId: number | undefined) {
    if (requestId === undefined) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/connections/request/${requestId}`,
            {
                method: "DELETE",
                credentials: "include",
            },
        );

        if (!response.ok) {
            throw new Error("Failed to delete request");
        }

        return response.json();
    } catch (error) {
        console.error(`Error deleting request ID ${requestId}:`, error);
    }
}

export async function declineConnectionRequest(requestId: number | undefined) {
    if (requestId === undefined) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/connections/request/${requestId}`,
            {
                method: "PATCH",
                credentials: "include",
            },
        );

        if (!response.ok) {
            throw new Error("Failed to decline request");
        }

        return response.json();
    } catch (error) {
        console.error(`Error declining request ID ${requestId}:`, error);
    }
}

export async function acceptConnectionRequest(userId: number) {
    try {
        const response = await fetch(
            `${API_URL}/connections/accept/${userId}`,
            {
                method: "POST",
                credentials: "include",
            },
        );

        if (!response.ok) {
            throw new Error("Failed to accept request");
        }

        return response.json();
    } catch (error) {
        console.error(
            `Error accepting the request user's ID ${userId}:`,
            error,
        );
    }
}

export async function deleteUserFromConnections(userId: number) {
    try {
        const response = await fetch(`${API_URL}/connections/${userId}`, {
            method: "DELETE",
            credentials: "include",
        });

        if (!response.ok) {
            throw new Error("Failed to delete user from connections");
        }

        return response.json();
    } catch (error) {
        console.error(
            `Error deleting from connections user ID ${userId}:`,
            error,
        );
    }
}

export async function getOrCreateChat(
    userId: number,
): Promise<{ chatId: number }> {
    const response = await fetch(`${API_URL}/chats/${userId}`, {
        method: "POST",
        credentials: "include",
    });
    const data = await response.json();
    if (!response.ok) throw new Error("Failed to create chat");

    //robustness
    const chatId = data?.chatId ?? data?.chat?.id ?? data?.id;

    if (typeof chatId !== "number") {
        throw new Error("Chat id missing in response");
    }

    return { chatId };
}

export async function dismissRecommendedUser(userId: number) {
    const response = await fetch(
        `${API_URL}/recommendations/${userId}/dismiss`,
        {
            method: "POST",
            credentials: "include",
        },
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data?.message || "Failed to dismiss recommendation");
    }

    return data;
}

export async function deleteChat(chatId: number) {
    const response = await fetch(`${API_URL}/chats/${chatId}`, {
        method: "DELETE",
        credentials: "include",
    });
    if (!response.ok) throw new Error("Failed to delete chat");
    return response.json();
}
