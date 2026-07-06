import ProfileForm from "../components/ProfileForm";
import type { Profile } from "../types";
import React from "react";
import ProfileCard from "../components/ProfileCard";

type ProfilePageProps = {
    profile: Profile | null;
    onProfileSaved: (profile: Profile) => void;
};

function display(value: string | number | null | undefined) {
    return value ?? "Not provided";
}

function ProfilePage({ profile, onProfileSaved }: ProfilePageProps) {
    const [isEditing, setIsEditing] = React.useState(false);

    const showSummary = profile && profile.isComplete && !isEditing;

    return (
        <section className="profile-section">
            <h2>Profile</h2>

            {showSummary ? (
                <ProfileCard
                    profile={profile}
                    setIsEditing={setIsEditing}
                    display={display}
                />
            ) : (
                <ProfileForm
                    profile={profile}
                    onProfileSaved={(savedProfile) => {
                        onProfileSaved(savedProfile);
                        setIsEditing(false);
                    }}
                />
            )}
        </section>
    );
}

export default ProfilePage;
