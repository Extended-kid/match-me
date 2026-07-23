import ProfileForm from "../components/profile-components/ProfileForm";
import type { Profile, UserLocation, UserLocationResponse } from "../types";
import React, { useEffect, useState } from "react";
import ProfileCard from "../components/profile-components/ProfileCard";
import { API_URL } from "../api";

type ProfilePageProps = {
    profile: Profile | null;
    onProfileSaved: (profile: Profile) => void;
    forceEditing?: boolean;
};

function display(value: string | number | null | undefined) {
    return value ?? "Not provided";
}

function ProfilePage({
    profile,
    onProfileSaved,
    forceEditing,
}: ProfilePageProps) {
    const [userLocation, setUserLocation] = useState<UserLocation>();
    const [isEditing, setIsEditing] = useState(forceEditing ?? false);

    useEffect(() => {
        async function loadUserLocation() {
            try {
                const response = await fetch(`${API_URL}/locations/`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                });

                if (response.status === 404) {
                    setUserLocation(undefined);
                    return;
                }

                if (!response.ok) {
                    throw new Error("Failde to load user location");
                }

                const data: UserLocationResponse = await response.json();

                setUserLocation(data.location);
            } catch (error) {
                console.error("Failde to load user location", error);
                setUserLocation(undefined);
            }
        }
        loadUserLocation();
    }, [profile]);

    return (
        <section className="profile-section">
            {!isEditing && <h2>Profile</h2>}

            {isEditing || !profile ? (
                <ProfileForm
                    profile={profile}
                    userLocation={userLocation ?? null}
                    onProfileSaved={(savedProfile) => {
                        onProfileSaved(savedProfile);
                        setIsEditing(false);
                    }}
                />
            ) : (
                <ProfileCard
                    profile={profile}
                    isOnline={true}
                    setIsEditing={setIsEditing}
                    display={display}
                    onEdit={() => setIsEditing(true)}
                />
            )}
        </section>
    );
}

export default ProfilePage;
