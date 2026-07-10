import type { ConnectionRequest } from "../../types";

type SentRequestPreviewProps = {
    request: ConnectionRequest;
};

function SentRequestPreview({ request }: SentRequestPreviewProps) {
    return (
        <div className="sent-request-preview">
            <p>User id: {request.userId}</p>
            <p>Status: {request.declined ? "Declined" : "Pending"}</p>
        </div>
    );
}

export default SentRequestPreview;