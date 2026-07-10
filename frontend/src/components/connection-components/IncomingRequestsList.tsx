import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import { ConnectionRequest } from "../../types";
import IncomingRequestPreview from "./IncomingRequestPreview";

function IncomingRequstsList() {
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
    }, []);
    return (
        <section className="incoming-requests-list">
            <h3>Incoming requests</h3>

            {requests.length === 0 ? (
                <p>No Incoming requests</p>
            ) : (
                requests.map((request) => (
                    <IncomingRequestPreview
                        key={request.id}
                        request={request}
                    />
                ))
            )}
        </section>
    );
}

export default IncomingRequstsList;
