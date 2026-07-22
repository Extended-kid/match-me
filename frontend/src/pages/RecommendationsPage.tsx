// RecommendationsPage.tsx placeholder component
import { SyntheticEvent, useEffect, useState } from "react";
import { API_URL } from "../api";
import RecommendationCard from "../components/RecommendationCard";
import UserProfileModal from "../components/UserProfileModal";
import * as profileActions from "../api/profileActions";

function RecommendationsPage() {
    const [lookupId, setLookupId] = useState("");
    const [message, setMessage] = useState("");
    const [page, setPage] = useState(0);
    const [recommendedIds, setRecommendedIds] = useState<number[]>([]);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
    const [cardsPerPage, setCardsPerPage] = useState(() =>
        window.innerWidth <= 1024 ? 1 : 3,
    );

    const totalPages = Math.ceil(recommendedIds.length / cardsPerPage);

    async function loadRecommendations() {
        const response = await fetch(`${API_URL}/recommendations`, {
            credentials: "include",
        });
        const data = await response.json();
        if (response.ok) {
            setRecommendedIds(data.userIds);
        }
    }

    useEffect(() => {
        loadRecommendations();
    }, []);

    useEffect(() => {
        function handleResize() {
            setCardsPerPage(window.innerWidth <= 1024 ? 1 : 3);
        }

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        setPage(0);
    }, [cardsPerPage]);

    async function handleLookup(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault();
        setMessage("");

        const parsedId = Number(lookupId);
        if (!Number.isInteger(parsedId) || parsedId <= 0) {
            setMessage("Enter a valid positive user id");
            return;
        }

        setSelectedUserId(parsedId);
    }

    async function handleNotInterested(userId: number) {
        await profileActions.dismissRecommendedUser(userId);
        await loadRecommendations();
        setSelectedUserId(null);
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
                                onClick={() => setSelectedUserId(userId)}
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
