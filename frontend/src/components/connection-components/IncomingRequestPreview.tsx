import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import type { ConnectionRequest, Profile } from "../../types";
import { mapProfileResponseToProfile } from "../../utils/mappers";
import ProfileAvatar from "../profile-components/ProfileAvatar";

type IncomingRequestPreviewProps = {
    request: ConnectionRequest;
    onRequestHandled: (requestId: number) => void;
    onSelectUser: () => void;
};

type RequestUserPreview = {
    name: string;
    profilePictureUrl: string | null;
};

function IncomingRequestPreview({
    request,
    onRequestHandled,
    onSelectUser,
}: IncomingRequestPreviewProps) {
    const className = "incoming-request-preview";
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

    async function handleAcceptRequest() {
        try {
            const response = await fetch(
                `${API_URL}/connections/accept/${request.userId}`,
                {
                    method: "POST",
                    credentials: "include",
                },
            );

            if (!response.ok) {
                return;
            }

            onRequestHandled(request.id);
        } catch (error) {
            console.error("Failed to accept request:", error);
        }
    }

    async function handleDeclineRequest() {
        try {
            const response = await fetch(
                `${API_URL}/connections/request/${request.id}`,
                {
                    method: "PATCH",
                    credentials: "include",
                },
            );

            if (!response.ok) {
                return;
            }

            onRequestHandled(request.id);
        } catch (error) {
            console.error("Failed to decline request:", error);
        }
    }

    return (
        <div className={className}>
            <div className={`${className}-content`}>
                <ProfileAvatar
                    userName={userPreview?.name ?? "?"}
                    userPictureUrl={userPreview?.profilePictureUrl ?? null}
                    className={`${className}-avatar`}
                    onClick={onSelectUser}
                />

                <span className={`${className}-name`}>
                    {userPreview?.name ?? "Loading..."}
                </span>

                <button type="button" onClick={handleAcceptRequest}>
                    Accept
                </button>
                <button type="button" onClick={handleDeclineRequest}>
                    Decline
                </button>
            </div>
        </div>
    );
}

export default IncomingRequestPreview;
