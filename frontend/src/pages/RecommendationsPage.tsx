// RecommendationsPage.tsx placeholder component
import { SyntheticEvent, useEffect, useState } from "react";
import { API_URL } from "../api";
import RecommendationCard from "../components/RecommendationCard";
import { useModal } from "../context/ModalProvider";
import UserProfileModal from "../components/UserProfileModal";
import * as profileActions from "../api/profileActions";

function display(value: string | number | null | undefined) {
    return value ?? "Not provided";
}

const minDistance = 0;
const maxDistance = 100;

function RecommendationsPage() {
    // Temperary
    const { openProfileModal } = useModal();

    const [lookupId, setLookupId] = useState("");
    const [message, setMessage] = useState("");
    const [page, setPage] = useState(0);
    const [recommendedIds, setRecommendedIds] = useState<number[]>([]);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
    const [preferedDistance, setPreferedDistance] = useState(100);
    const [appliedDistance, setAppliedDistance] = useState(100);

    const CARDS_PER_PAGE = 3;
    const totalPages = Math.ceil(recommendedIds.length / CARDS_PER_PAGE);

    function renderDistanceSlider() {
        return (
            <div className="recommendation-header">
                <h1 className="recommendation-title">recommendations</h1>
                <span className="recommendation-count">
                    {recommendedIds.length}
                </span>
                <div className="distance-control">
                    <div className="distance-info">
                        <span className="distance-label">Distance</span>
                        <span className="distance-value">
                            <span className="distance-distance">
                                {preferedDistance}
                            </span>
                            <span className="distance-unit">km</span>
                        </span>
                    </div>
                    <div className="distance-slider-wrapper">
                        <span className="distance-min-label">
                            {minDistance}
                        </span>
                        <input
                            type="range"
                            name="Max distance"
                            min={0}
                            max={100}
                            value={preferedDistance}
                            onChange={(event) =>
                                handlePreferedDistanceChange(
                                    Number(event.target.value),
                                )
                            }
                        />
                        <span className="distance-max-label">
                            {maxDistance}
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    async function loadRecommendations() {
        const response = await fetch(
            `${API_URL}/recommendations?distance=${appliedDistance}&limit=10`,
            {
                credentials: "include",
            },
        );
        const data = await response.json();

        if (response.ok) {
            setRecommendedIds(data.userIds);
            setPage(0);
        }
    }

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            setAppliedDistance(preferedDistance);
        }, 500);

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [preferedDistance]);

    useEffect(() => {
        loadRecommendations();
    }, [appliedDistance]);

    function handlePreferedDistanceChange(distance: number) {
        setPreferedDistance(distance);
    }

    async function handleNotInterested(userId: number) {
        await profileActions.dismissRecommendedUser(userId);
        await loadRecommendations();
        setSelectedUserId(null);
    }

    return (
        <section className="recommendations-page">
            {renderDistanceSlider()}
            {recommendedIds.length === 0 ? (
                <p className="recommendations-empty">
                    No recommendations found.
                </p>
            ) : (
                <div className="recommendation-content">
                    <h2 className="recommendations-subtitle">
                        People near you
                    </h2>
                    <div className="recommendation-carousel">
                        <button
                            className="carousel-arrow"
                            onClick={() => setPage((p) => p - 1)}
                            disabled={page === 0}
                        >
                            ‹
                        </button>
                        <div className="recommendation-cards-container">
                            {recommendedIds
                                .slice(
                                    page * CARDS_PER_PAGE,
                                    page * CARDS_PER_PAGE + CARDS_PER_PAGE,
                                )
                                .map((userId) => (
                                    <RecommendationCard
                                        key={userId}
                                        userId={userId}
                                        onClick={() =>
                                            setSelectedUserId(userId)
                                        }
                                    />
                                ))}
                        </div>
                        <button
                            className="carousel-arrow"
                            onClick={() => setPage((p) => p + 1)}
                            disabled={page >= totalPages - 1}
                        >
                            ›
                        </button>
                    </div>
                </div>
            )}
            {selectedUserId !== null && (
                <UserProfileModal
                    userId={selectedUserId}
                    onClose={() => setSelectedUserId(null)}
                    onNotInterested={handleNotInterested}
                />
            )}
        </section>
    );
}

export default RecommendationsPage;
