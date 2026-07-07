import { useEffect, useState } from "react";
import { API_URL } from "../api";
import type { Profile, UserInterest } from "../types";
import { mapProfileResponseToProfile } from "../utils/mappers";

type RecommendationCardProps = {
    userId: number;
    onClick: (profile: Profile, interests: UserInterest[]) => void;
};

function RecommendationCard({ userId, onClick }: RecommendationCardProps) {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [interests, setInterests] = useState<UserInterest[]>([]);

    useEffect(() => {
        async function load() {
            try {
                const response = await fetch(
                    `${API_URL}/recommendations/${userId}/card`,
                    {
                        credentials: "include",
                    },
                );

                const data = await response.json();

                console.log("card data:", data);

                if (!response.ok) {
                    return;
                }

                setProfile(mapProfileResponseToProfile(data.profile));
                setInterests(data.interests);
            } catch (error) {
                console.error("Failed to load recommendation card:", error);
            }
            const response = await fetch(
                `${API_URL}/recommendations/${userId}/card`,
                {
                    credentials: "include",
                },
            );

            const data = await response.json();

            console.log("card data:", data);

            if (!response.ok) {
                return;
            }

            setProfile(mapProfileResponseToProfile(data.profile));
            setInterests(data.interests);
        }
        load();
    }, [userId]);

    if (!profile) return <div className="recommendation-card">Loading...</div>;

    return (
        <div
            className="recommendation-card"
            onClick={() => onClick(profile, interests)}
            style={{ cursor: "pointer" }}
        >
            <div className="recommendation-card-avatar recommendation-card-avatar-placeholder">
                {profile.name?.charAt(0).toUpperCase() ?? "?"}
            </div>
            <p className="recommendation-card-name-age">
                {profile.name ?? "Unknown"}, {profile.age ?? "?"}
            </p>
            <div className="recommendation-card-interests">
                {interests.map((interest) => (
                    <span
                        key={interest.name}
                        className="recommendation-card-tag"
                    >
                        {interest.name} {"★".repeat(interest.importance)}
                        {"☆".repeat(5 - interest.importance)}
                    </span>
                ))}
            </div>
        </div>
    );
}

export default RecommendationCard;
