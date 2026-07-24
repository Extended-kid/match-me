import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import { ConnectionRequest } from "../../types";
import IncomingRequestPreview from "./IncomingRequestPreview";

type IncomingRequestsListProps = {
    connectionsUpdateTrigger: number;
    onSelectUser: (userId: number) => void;
};

function IncomingRequestsList({
    connectionsUpdateTrigger,
    onSelectUser,
}: IncomingRequestsListProps) {
    const [requests, setRequests] = useState<ConnectionRequest[]>([]);

    useEffect(() => {
        async function loadRequestIds() {
            try {
                const response = await fetch(
                    `${API_URL}/connections/incoming`,
                    {
                        credentials: "include",
                    },
                );

                if (!response.ok) {
                    return;
                }

                const data = await response.json();

                setRequests(data.requests);
            } catch (error) {
                console.error("Failed to get requests:", error);
            }
        }
        loadRequestIds();
    }, [connectionsUpdateTrigger]);

    function handleRequestHandled(requestId: number) {
        setRequests((prevRequests) =>
            prevRequests.filter((request) => request.id !== requestId),
        );
    }

    return (
        <section className="incoming-requests-list">
            <h3>Incoming requests</h3>

            {requests.length === 0 ? (
                <p>No Incoming requests</p>
            ) : (
                <div className="incoming-requests-list-scroll">
                    {requests.map((request) => (
                        <IncomingRequestPreview
                            key={request.id}
                            request={request}
                            onRequestHandled={handleRequestHandled}
                            onSelectUser={() => onSelectUser(request.userId)}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

export default IncomingRequestsList;
