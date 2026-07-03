// RecommendationsPage.tsx placeholder component
import { SyntheticEvent, useState } from "react";
import { API_URL } from "../api";

type PublicProfile = {
    userId: number;
    displayName: string | null;
    age: number | null;
    city: string | null;
    gender: string | null;
    profilePictureUrl: string | null;
    aboutMe: string | null;
    isComplete: boolean;
};

function display(value: string | number | null | undefined) {
    return value ?? "Not provided";
}

function RecommendationsPage() {
    const [lookupId, setLookupId] = useState("");
    const [profile, setProfile] = useState<PublicProfile | null>(null);
    const [message, setMessage] = useState("");

    async function handleLookup(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault();
        setMessage("");
        setProfile(null);

        const parsedId = Number(lookupId);
        if (!Number.isInteger(parsedId) || parsedId <= 0) {
            setMessage("Enter a valid positive user id");
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/users/${parsedId}/profile`,
                { credentials: "include" },
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Profile not found");
                return;
            }

            setProfile(data.profile);
        } catch (error) {
            console.error("Failed to fetch profile:", error);
            setMessage("Request failed. Check console.");
        }
    }

    return (
        <section className="recommendations-page">
            <h2>Recommendations</h2>

            <form className="lookup-form" onSubmit={handleLookup}>
                <input
                    type="number"
                    min="1"
                    placeholder="Enter user id"
                    value={lookupId}
                    onChange={(event) => setLookupId(event.target.value)}
                />
                <button type="submit">Find profile</button>
            </form>

            {message ? <p className="lookup-message">{message}</p> : null}

            {profile ? (
                <article className="profile-summary">
                    {profile.profilePictureUrl ? (
                        <img
                            className="profile-avatar"
                            src={profile.profilePictureUrl}
                            alt={`${display(profile.displayName)} profile`}
                        />
                    ) : (
                        <div className="profile-avatar profile-avatar-placeholder">
                            {display(profile.displayName)
                                .toString()
                                .charAt(0)
                                .toUpperCase() || "?"}
                        </div>
                    )}

                    <p>
                        <strong>User ID:</strong> {profile.userId}
                    </p>
                    <p>
                        <strong>Name:</strong> {display(profile.displayName)}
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
                </article>
            ) : null}
        </section>
    );
}

export default RecommendationsPage;
