import ProfileForm from "../components/ProfileForm";
import type { Profile } from "../types";
import React from "react";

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
                <div className="profile-summary">
                    {profile.profilePictureUrl ? (
                        <img
                            className="profile-avatar"
                            src={profile.profilePictureUrl}
                            alt={`${display(profile.name)} profile`}
                        />
                    ) : (
                        <div className="profile-avatar profile-avatar-placeholder">
                            {display(profile.name)
                                .toString()
                                .charAt(0)
                                .toUpperCase() || "?"}
                        </div>
                    )}
                    <p>
                        <strong>Name:</strong> {display(profile.name)}
                    </p>
                    <p>
                        <strong>Age:</strong> {display(profile.age)}
                    </p>
                    <p>
                        <strong>City:</strong> {display(profile.city)}
                    </p>
                    <p>
                        <strong>Gender:</strong> {display(profile.gender)}
                    </p>
                    <p>
                        <strong>About me:</strong> {display(profile.aboutMe)}
                    </p>

                    <button type="button" onClick={() => setIsEditing(true)}>
                        Edit profile
                    </button>
                </div>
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
