import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import type { Profile } from "../../types";
import { mapProfileResponseToProfile } from "../../utils/mappers";
import ProfileAvatar from "../ProfileAvatar";

type ConnectedUserPreviewProps = {
    userId: number;
};

function ConnectedUserPreview({ userId }: ConnectedUserPreviewProps) {
    const className = "connected-user-preview";
    const [profile, setProfile] = useState<Profile | null>(null);

    useEffect(() => {
        async function loadUserProfile() {
            try {
                const response = await fetch(
                    `${API_URL}/users/${userId}/profile`,
                    {
                        credentials: "include",
                    },
                );

                const data = await response.json();

                console.log("connected user profile data:", data);

                if (!response.ok) {
                    console.error(
                        `Failed to fetch profile for user ID ${userId}`,
                        data,
                    );
                    return;
                }

                setProfile(mapProfileResponseToProfile(data.profile));
            } catch (error) {
                console.error(
                    `Error fetching profile for user ID ${userId}:`,
                    error,
                );
            }
        }

        loadUserProfile();
    }, [userId]);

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

                <div className={`${className}-status`}></div>
            </div>
        </div>
    );
}

export default ConnectedUserPreview;
