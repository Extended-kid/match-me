import { useState } from "react";
import { API_URL } from "../api";

type LogoutButtonProps = {
    onLogout: () => void;
};

function LogoutButton({ onLogout }: LogoutButtonProps) {
    const [message, setMessage] = useState("");

    async function handleLogout() {
        try {
            const response = await fetch(`${API_URL}/auth/logout`, {
                method: "POST",
                credentials: "include",
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Logout failed");
                return;
            }

            setMessage("Logged out!");
            onLogout();
        } catch (error) {
            console.error("Logout request failed:", error);
            setMessage("Logout failed.");
        }
    }

    return (
        <div>
            <button type="button" onClick={handleLogout}>
                Logout
            </button>

            <p>{message}</p>
        </div>
    );
}

export default LogoutButton;
