import type { ConnectionRequest } from "../../types";

type IncomingRequestPreviewProps = {
    request: ConnectionRequest;
};

function SentRequestPreview({ request }: IncomingRequestPreviewProps) {
    return (
        <div className="sent-request-preview">
            <p>User id: {request.userId}</p>
            <p>Status: {request.declined ? "Declined" : "Pending"}</p>
        </div>
    );
}

export default SentRequestPreview;