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
            `Error deliting from connections user ID ${userId}:`,
            error,
        );
    }
}
