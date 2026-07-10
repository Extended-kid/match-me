import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import type { ConnectionRequest, Profile } from "../../types";
import { mapProfileResponseToProfile } from "../../utils/mappers";
import ProfileAvatar from "../ProfileAvatar";

type SentRequestPreviewProps = {
    request: ConnectionRequest;
    onRequestDeleted: (requestId: number) => void;
};

function SentRequestPreview({
    request,
    onRequestDeleted,
}: SentRequestPreviewProps) {
    const className = "sent-request-preview";
    const [profile, setProfile] = useState<Profile | null>(null);

    useEffect(() => {
        async function loadUserProfile() {
            try {
                const response = await fetch(
                    `${API_URL}/users/${request.userId}/profile`,
                    { credentials: "include" },
                );

                if (!response.ok) {
                    return;
                }

                const data = await response.json();

                setProfile(mapProfileResponseToProfile(data.profile));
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
                    userName={profile?.name ?? "?"}
                    userPictureUrl={profile?.profilePictureUrl ?? null}
                    className={`${className}-avatar`}
                />

                <span className={`${className}-name`}>
                    {profile?.name ?? "Loading..."}
                </span>

                <button type="button" onClick={handleCancelRequest}>
                    Cancel
                </button>
            </div>
        </div>
    );
}

export default SentRequestPreview;
