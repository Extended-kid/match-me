import { useEffect, useState } from "react";
import { API_URL } from "../api";
import type { Profile } from "../types";

type RecommendationCardProps = {
    userId: number;
    onClick: (
        profile: Profile,
        interests: { name: string; importance: number }[],
    ) => void;
};

function RecommendationCard({ userId, onClick }: RecommendationCardProps) {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [interests, setInterests] = useState<
        { name: string; importance: number }[]
    >([]);

    useEffect(() => {
        async function load() {
            const [profileRes, interestsRes] = await Promise.all([
                fetch(`${API_URL}/users/${userId}/profile`, {
                    credentials: "include",
                }),
                fetch(`${API_URL}/users/${userId}/interests`, {
                    credentials: "include",
                }),
            ]);
            if (profileRes.ok) {
                const data = await profileRes.json();
                setProfile({
                    id: data.profile.userId,
                    email: data.profile.email ?? "",
                    name: data.profile.displayName,
                    age: data.profile.age,
                    city: data.profile.city,
                    gender: data.profile.gender,
                    profilePictureUrl: data.profile.profilePictureUrl,
                    aboutMe: data.profile.aboutMe,
                    isComplete: data.profile.isComplete,
                });
            }
            if (interestsRes.ok) {
                const data = await interestsRes.json();
                setInterests(data.interests);
            }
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
                {interests.map((i) => (
                    <span key={i.name} className="recommendation-card-tag">
                        {i.name} {"★".repeat(i.importance)}
                        {"☆".repeat(5 - i.importance)}
                    </span>
                ))}
            </div>
        </div>
    );
}

export default RecommendationCard;
