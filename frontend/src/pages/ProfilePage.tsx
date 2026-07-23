import ProfileForm from "../components/ProfileForm";
import type { Profile } from "../types";
import React from "react";
import ProfileCard from "../components/ProfileCard";
import { API_URL } from "../api";

type ProfilePageProps = {
    profile: Profile | null;
    onProfileSaved: (profile: Profile) => void;
};

function display(value: string | number | null | undefined) {
    return value ?? "Not provided";
}

function ProfilePage({ profile, onProfileSaved }: ProfilePageProps) {
    const [isEditing, setIsEditing] = React.useState(false);
    const [preferredGenders, setPreferredGenders] = React.useState<string[]>(
        profile?.preferredGenders ?? [],
    );

    const showSummary = profile && profile.isComplete && !isEditing;

    function toggleGender(gender: string) {
        setPreferredGenders((currentGenders) =>
            currentGenders.includes(gender)
                ? currentGenders.filter(
                      (currentGender) => currentGender !== gender,
                  )
                : [...currentGenders, gender],
        );
    }

    async function savePreferredGenders(event: React.FormEvent) {
        event.preventDefault();
        const response = await fetch(`${API_URL}/profile`, {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: profile?.name,
                age: profile?.age,
                city: profile?.city,
                gender: profile?.gender,
                profilePictureUrl: profile?.profilePictureUrl,
                aboutMe: profile?.aboutMe,
                preferredGenders,
            }),
        });
        if (response.ok) {
            const data = await response.json();
            onProfileSaved(data.profile);
        }
    }

    React.useEffect(() => {
        setPreferredGenders(profile?.preferredGenders ?? []);
    }, [profile]);

    return (
        <section className="profile-section">
            <h2>Profile</h2>

            {showSummary ? (
                <ProfileCard
                    profile={profile}
                    isOnline={true}
                    setIsEditing={setIsEditing}
                    display={display}
                    relationshipStatus="own"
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

            <div className="gender-preference-section">
                <h4>Gender Preference</h4>
                <form onSubmit={savePreferredGenders}>
                    <label>
                        <input
                            type="checkbox"
                            name="gender"
                            value="Male"
                            checked={preferredGenders.includes("Male")}
                            onChange={() => toggleGender("Male")}
                        />
                        Male
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            name="gender"
                            value="Female"
                            checked={preferredGenders.includes("Female")}
                            onChange={() => toggleGender("Female")}
                        />
                        Female
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            name="gender"
                            value="Non-binary"
                            checked={preferredGenders.includes("Non-binary")}
                            onChange={() => toggleGender("Non-binary")}
                        />
                        Non-binary
                    </label>
                    <button type="submit">Save preferences</button>
                </form>
            </div>
        </section>
    );
}

export default ProfilePage;
