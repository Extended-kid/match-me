import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import type { ConnectionRequest } from "../../types";
import SentRequestPreview from "./SentRequestPreview";

type SentRequestsListProps = {
    connectionsUpdateTrigger: number;
    onSelectUser: (userId: number) => void;
};

function SentRequestsList({
    connectionsUpdateTrigger,
    onSelectUser,
}: SentRequestsListProps) {
    const [requests, setRequests] = useState<ConnectionRequest[]>([]);

    useEffect(() => {
        async function loadRequests() {
            try {
                const response = await fetch(`${API_URL}/connections/sent`, {
                    credentials: "include",
                });

                if (!response.ok) {
                    return;
                }

                const data = await response.json();

                setRequests(data.requests ?? []);
            } catch (error) {
                console.error("Failed to get requests:", error);
            }
        }
        loadRequests();
    }, [connectionsUpdateTrigger]);

    function handleRequestDeleted(requestId: number) {
        setRequests((prevRequests) =>
            prevRequests.filter((request) => request.id !== requestId),
        );
    }

    return (
        <section className="sent-requests-list">
            <h3>Sent requests</h3>

            {requests.length === 0 ? (
                <p>No sent requests</p>
            ) : (
                <div className="sent-requests-list-scroll">
                    {requests.map((request) => (
                        <SentRequestPreview
                            key={request.id}
                            request={request}
                            onRequestDeleted={handleRequestDeleted}
                            onUserSelect={() => onSelectUser(request.userId)}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

export default SentRequestsList;
