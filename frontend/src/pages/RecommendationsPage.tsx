// RecommendationsPage.tsx placeholder component
import { SyntheticEvent, useEffect, useState } from "react";
import { API_URL } from "../api";
import RecommendationCard from "../components/RecommendationCard";
import { useModal } from "../context/ModalProvider";
import UserProfileModal from "../components/UserProfileModal";

function display(value: string | number | null | undefined) {
    return value ?? "Not provided";
}

function RecommendationsPage() {
    // Temperary
    const { openProfileModal } = useModal();

    const [lookupId, setLookupId] = useState("");
    const [message, setMessage] = useState("");
    const [page, setPage] = useState(0);
    const [recommendedIds, setRecommendedIds] = useState<number[]>([]);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

    const CARDS_PER_PAGE = 3;
    const totalPages = Math.ceil(recommendedIds.length / CARDS_PER_PAGE);

    useEffect(() => {
        async function loadRecommendations() {
            try {
                const response = await fetch(`${API_URL}/recommendations`, {
                    credentials: "include",
                });

                const data = await response.json();

                console.log("recommendations response:", data);

                if (response.ok) {
                    setRecommendedIds(data.userIds);
                }
            } catch (error) {
                console.error("Failed to fetch recommendations:", error);
            }
        }
        loadRecommendations();
    }, []);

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

    return (
        <section className="recommendations-page">
            <button type="button" onClick={() => openProfileModal(5)}>
                Open profile
            </button>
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
                            page * CARDS_PER_PAGE,
                            page * CARDS_PER_PAGE + CARDS_PER_PAGE,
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
                />
            )}
        </section>
    );
}

export default RecommendationsPage;
