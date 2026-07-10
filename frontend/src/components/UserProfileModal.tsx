import { useEffect, useState } from "react";
import { API_URL } from "../api";
import type { Profile, UserInterest } from "../types";
import { mapProfileResponseToProfile } from "../utils/mappers";
import ProfileCard from "./ProfileCard";
import { createPortal } from "react-dom";

type UserProfileModalProps = {
    userId: number;
    onClose: () => void;
};

function display(value: string | number | null | undefined) {
    return value ?? "Not provided";
}

function UserProfileModal({ userId, onClose }: UserProfileModalProps) {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [interests, setInterests] = useState<UserInterest[]>([]);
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
            } catch {
                setError("Failed to load profile");
            } finally {
                setLoading(false);
            }
        }
        load();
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
                        display={display}
                        interests={interests}
                    />
                )}
            </div>
        </div>,
        document.body,
    );
}

export default UserProfileModal;
