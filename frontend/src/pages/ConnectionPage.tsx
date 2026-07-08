import { useEffect, useState } from "react";
import { API_URL } from "../api";

function ConnectionPage() {
    const [connectedUserIds, setConnectedUserIds] = useState<number[]>([]);

    const className = "connection-page"

    async function loadConnectedUserIds() {
        try {
            const response = await fetch(`${API_URL}/connections`, {
                credentials: "include",
            });

            if (!response.ok) {
                return;
            }

            const data = await response.json();

            setConnectedUserIds(data.connectedUsers);
        } catch (error) {
            console.error("Failed to get connection:", error);
        }
    }

    useEffect(() => {
        async function loadConnectedUserIds() {
            try {
                const response = await fetch(`${API_URL}/connections`, {
                    credentials: "include",
                });

                if (!response.ok) {
                    return;
                }

                const data = await response.json();

                setConnectedUserIds(data.connectedUsers);
            } catch (error) {
                console.error("Failed to get connection:", error);
            }
        }
    },[]);

    return (
        <section className={`${className}`}>
            
        </section>
    )
}
