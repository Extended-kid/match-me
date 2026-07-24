import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import type { ConnectionRequest, Profile } from "../../types";
import { mapProfileResponseToProfile } from "../../utils/mappers";
import ProfileAvatar from "../profile-components/ProfileAvatar";

type SentRequestPreviewProps = {
    request: ConnectionRequest;
    onRequestDeleted: (requestId: number) => void;
    onUserSelect: () => void;
};

type RequestUserPreview = {
    name: string;
    profilePictureUrl: string | null;
};

function SentRequestPreview({
    request,
    onRequestDeleted,
    onUserSelect,
}: SentRequestPreviewProps) {
    const className = "sent-request-preview";
    const [userPreview, setUserPreview] = useState<RequestUserPreview | null>(
        null,
    );

    useEffect(() => {
        async function loadUserProfile() {
            try {
                const response = await fetch(
                    `${API_URL}/users/${request.userId}`,
                    { credentials: "include" },
                );

                if (!response.ok) {
                    return;
                }

                const data = await response.json();

                setUserPreview({
                    name: data.user.displayName,
                    profilePictureUrl: data.user.profilePictureUrl,
                });
            } catch (error) {
                console.error("Failed to load request user profile:", error);
            }
        }

        loadUserProfile();
    }, [request.userId]);

    async function handleCancelRequest() {
        try {
            const response = await fetch(
                `${API_URL}/connections/request/${request.id}`,
                {
                    method: "DELETE",
                    credentials: "include",
                },
            );

            if (!response.ok) {
                return;
            }

            onRequestDeleted(request.id);
        } catch (error) {
            console.error("Failed to cancel request:", error);
        }
    }

    return (
        <div className={className}>
            <div className={`${className}-content`}>
                <ProfileAvatar
                    userName={userPreview?.name ?? "?"}
                    userPictureUrl={userPreview?.profilePictureUrl ?? null}
                    className={`${className}-avatar`}
                    onClick={onUserSelect}
                />

                <span className={`${className}-name`}>
                    {userPreview?.name ?? "Loading..."}
                </span>

                <button type="button" onClick={handleCancelRequest}>
                    Cancel
                </button>
            </div>
        </div>
    );
}

export default SentRequestPreview;
