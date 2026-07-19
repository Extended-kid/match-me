import { useEffect, useState } from "react";
import { API_URL } from "../api";
import type { Profile, RelationshipStatus, UserInterest } from "../types";
import { mapProfileResponseToProfile } from "../utils/mappers";
import ProfileCard from "./ProfileCard";
import { createPortal } from "react-dom";
import { socket } from "../socket";

type UserProfileModalProps = {
    userId: number;
    onClose: () => void;
    onMessage?: (chatId: number) => void;
    showNotInterested?: boolean;
    onNotInterested?: (userId: number) => Promise<void> | void;
};

function display(value: string | number | null | undefined) {
    return value ?? "Not provided";
}

function UserProfileModal({
    userId,
    onClose,
    onMessage,
    showNotInterested,
    onNotInterested,
}: UserProfileModalProps) {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [interests, setInterests] = useState<UserInterest[]>([]);
    const [relationshipStatus, setRelationshipStatus] =
        useState<RelationshipStatus>("none");
    const [requestId, setRequestId] = useState<number | null>(null);
    const [isOnline, setIsOnline] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function load() {
            try {
                const response = await fetch(
                    `${API_URL}/users/${userId}/card`,
                    {
                        credentials: "include",
                    },
                );

                const data = await response.json();

                if (!response.ok) {
                    setError(data.message ?? "Failed to load profile");
                    return;
                }

                setProfile(mapProfileResponseToProfile(data.profile));
                setInterests(data.interests);
                setRelationshipStatus(data.relationshipStatus);
                setRequestId(data.requestId);
            } catch {
                setError("Failed to load profile");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [userId]);

    useEffect(() => {
        function handlePresenceUpdate(data: {
            userId: number;
            isOnline: boolean;
        }) {
            console.log("Presence update received:", data);

            if (data.userId === userId) {
                setIsOnline(data.isOnline);
            }
        }

        socket.on("presence_update", handlePresenceUpdate);
        socket.emit("subscribe_presence", userId);

        return () => {
            socket.emit("unsubscribe_presence", userId);
            socket.off("presence_update", handlePresenceUpdate);
        };
    }, [userId]);

    return createPortal(
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" type="button" onClick={onClose}>
                    ✕
                </button>

                {loading && <p>Loading...</p>}
                {error && <p>{error}</p>}
                {profile && (
                    <ProfileCard
                        profile={profile}
                        isOnline={isOnline}
                        display={display}
                        interests={interests}
                        relationshipStatus={relationshipStatus}
                        requestId={requestId}
                        onMessage={(chatId) => {
                            onMessage?.(chatId);
                            onClose();
                        }}
                        showNotInterested={showNotInterested}
                        onNotInterested={onNotInterested}
                    />
                )}
            </div>
        </div>,
        document.body,
    );
}

export default UserProfileModal;
