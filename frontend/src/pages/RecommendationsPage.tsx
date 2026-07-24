// RecommendationsPage.tsx placeholder component
import { SyntheticEvent, useEffect, useState } from "react";
import { API_URL } from "../api";
import RecommendationCard from "../components/RecommendationCard";
import UserProfileModal from "../components/profile-components/UserProfileModal";
import * as profileActions from "../api/profileActions";

function display(value: string | number | null | undefined) {
    return value ?? "Not provided";
}

const minDistance = 0;
const maxDistance = 200;

function RecommendationsPage() {
    const [lookupId, setLookupId] = useState("");
    const [message, setMessage] = useState("");
    const [page, setPage] = useState(0);
    const [recommendedIds, setRecommendedIds] = useState<number[]>([]);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
    const [preferedDistance, setPreferedDistance] = useState(maxDistance);
    const [appliedDistance, setAppliedDistance] = useState(maxDistance);
    const [cardsPerPage, setCardsPerPage] = useState(() =>
        getCardsPerPage(window.innerWidth),
    );

    const totalPages = Math.ceil(recommendedIds.length / cardsPerPage);

    function getCardsPerPage(width: number) {
        if (width <= 640) return 1; // phone
        if (width <= 899) return 2; // normal tablet
        return 3; // large tablet/desktop
    }

    function renderDistanceSlider() {
        return (
            <div className="recommendation-header">
                <h1 className="recommendation-title">distance</h1>

                <div className="distance-control">
                    <div className="distance-info">
                        <span className="distance-label"></span>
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
                            max={maxDistance}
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

    useEffect(() => {
        function handleResize() {
            setCardsPerPage(getCardsPerPage(window.innerWidth));
        }

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        setPage(0);
    }, [cardsPerPage]);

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
                        <span className="recommendation-count">
                            {recommendedIds.length}
                        </span>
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
                                    page * cardsPerPage,
                                    page * cardsPerPage + cardsPerPage,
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
