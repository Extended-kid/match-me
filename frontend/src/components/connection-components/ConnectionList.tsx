import { useEffect, useState } from "react";
import ConnectedUserPreview from "./ConnectedUserPreview";
import { API_URL } from "../../api";

function ConnectionList() {
    const [connectedUserIds, setConnectedUserIds] = useState<number[]>([]);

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

        loadConnectedUserIds();
    }, []);

    return (
        <div className="connection-list">
            {connectedUserIds.map((userId) => (
                <ConnectedUserPreview key={userId} userId={userId} />
            ))}
        </div>
    );
}

export default ConnectionList;
