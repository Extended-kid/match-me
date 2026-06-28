import { useEffect, useState } from "react";
import { API_URL } from "../api";
import type { Interest, UserInterest } from "../types";

function InterestsForm() {
    const [allInterests, setAllInterests] = useState<Interest[]>([]);
    const [userInterests, setUserInterests] = useState<UserInterest[]>([]);
    const [openCategory, setOpenCategory] = useState<string | null>(null);
    const [selectedInterest, setSelectedInterest] = useState<Interest | null>(
        null,
    );
    const [rating, setRating] = useState<number>(0);
    const [hoverRating, setHoverRating] = useState<number | null>(null);
    const [message, setMessage] = useState("");

    const interestsByCategory = allInterests.reduce<Record<string, Interest[]>>(
        (groups, interest) => {
            const category = interest.category || "other";

            if (!groups[category]) {
                groups[category] = [];
            }

            groups[category].push(interest);

            return groups;
        },
        {},
    );

    function toggleCategory(category: string) {
        setOpenCategory((currentCategory) =>
            currentCategory === category ? null : category,
        );
    }

    async function loadUserInterests() {
        try {
            const response = await fetch(`${API_URL}/me/interests`, {
                credentials: "include",
            });

            const data: { interests: UserInterest[] } = await response.json();

            if (!response.ok) {
                setMessage("Failed to load user interests");
                return;
            }

            setUserInterests(data.interests);
        } catch (error) {
            console.error("Failed to load user interests:", error);
            setMessage("Request failed");
        }
    }

    async function addUserInterest(interestId: number, importance: number) {
        if (!selectedInterest) {
            return;
        }

        const response = await fetch(`${API_URL}/me/interests`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                interestId,
                importance,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            setMessage(data.message || "Failed to add user interest");
            return;
        }

        setSelectedInterest(null);
        setRating(0);
        loadUserInterests();
    }

    useEffect(() => {
        async function loadAllInterests() {
            try {
                const response = await fetch(`${API_URL}/interests`);

                const data: Interest[] = await response.json();

                if (!response.ok) {
                    setMessage("Failed to load interests");
                    return;
                }

                setAllInterests(data);
            } catch (error) {
                console.error("Failed to load interests:", error);
                setMessage("Request failed");
            }
        }

        loadAllInterests();
        loadUserInterests();
    }, []);

    console.log("all interests:", allInterests);
    console.log("user interests:", userInterests);

    return (
        <section className="interests-form">
            {/* Modal window for selected interest */}

            {selectedInterest && (
                <div className="modal-backdrop">
                    <div className="modal modal-rating">
                        <header className="modal-header">
                            <h2>{selectedInterest.name}</h2>
                            <button
                                className="modal-close"
                                type="button"
                                onClick={() => setSelectedInterest(null)}
                            >
                                ×
                            </button>
                        </header>
                        <div className="modal-body">
                            How important this for you?
                        </div>
                        <div className="star-container">
                            <div className="stars-row">
                                <button
                                    className={`star-button ${
                                        1 <= (hoverRating ?? rating)
                                            ? "star-button-active"
                                            : ""
                                    }`}
                                    type="button"
                                    onClick={() => setRating(1)}
                                    onMouseEnter={() => setHoverRating(1)}
                                    onMouseLeave={() => setHoverRating(null)}
                                >
                                    ★
                                </button>

                                <button
                                    className={`star-button ${
                                        2 <= (hoverRating ?? rating)
                                            ? "star-button-active"
                                            : ""
                                    }`}
                                    type="button"
                                    onClick={() => setRating(2)}
                                    onMouseEnter={() => setHoverRating(2)}
                                    onMouseLeave={() => setHoverRating(null)}
                                >
                                    ★
                                </button>

                                <button
                                    className={`star-button ${
                                        3 <= (hoverRating ?? rating)
                                            ? "star-button-active"
                                            : ""
                                    }`}
                                    type="button"
                                    onClick={() => setRating(3)}
                                    onMouseEnter={() => setHoverRating(3)}
                                    onMouseLeave={() => setHoverRating(null)}
                                >
                                    ★
                                </button>

                                <button
                                    className={`star-button ${
                                        4 <= (hoverRating ?? rating)
                                            ? "star-button-active"
                                            : ""
                                    }`}
                                    type="button"
                                    onClick={() => setRating(4)}
                                    onMouseEnter={() => setHoverRating(4)}
                                    onMouseLeave={() => setHoverRating(null)}
                                >
                                    ★
                                </button>

                                <button
                                    className={`star-button ${
                                        5 <= (hoverRating ?? rating)
                                            ? "star-button-active"
                                            : ""
                                    }`}
                                    type="button"
                                    onClick={() => setRating(5)}
                                    onMouseEnter={() => setHoverRating(5)}
                                    onMouseLeave={() => setHoverRating(null)}
                                >
                                    ★
                                </button>
                            </div>
                            <div className="rating-hint">
                                ⭐ 1 = Not important · 5 = Very important
                            </div>
                            <div className="modal-actions">
                                <button
                                    className="modal-rating-close-secondary"
                                    type="button"
                                    onClick={() => setSelectedInterest(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className={`rating-submit ${rating === 0 ? "rating-submit-disabled" : ""}`}
                                    type="button"
                                    disabled={rating === 0}
                                    onClick={() => {
                                        addUserInterest(
                                            selectedInterest.id,
                                            rating,
                                        );

                                        console.log(
                                            `Added interest ${selectedInterest.name} with ${rating}`,
                                        );
                                    }}
                                >
                                    ➕ Add Interest
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {userInterests.length > 0 && <h2>Your Interests</h2>}
            {userInterests.map((UserInterest) => (
                <button key={UserInterest.id} type="button">
                    {UserInterest.name}
                    {UserInterest.importance}
                </button>
            ))}

            {message && <p>{message}</p>}

            <h2>Interests</h2>

            <div className="categories-grid">
                {Object.entries(interestsByCategory).map(
                    ([category, interests]) => (
                        <div
                            key={category}
                            className={`interest-category ${
                                openCategory === category
                                    ? "interest-category-open"
                                    : ""
                            }`}
                            onClick={() => toggleCategory(category)}
                        >
                            <div className="category-header">
                                <span>{category}</span>
                                <span>{interests.length}</span>
                                <span>
                                    {openCategory === category ? "▲" : "▼"}
                                </span>
                            </div>

                            <div
                                className={`interest-list ${
                                    openCategory === category
                                        ? "interest-list-open"
                                        : ""
                                }`}
                            >
                                {interests.map((interest) => (
                                    <button
                                        key={interest.id}
                                        className="interest-button"
                                        type="button"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            setSelectedInterest(interest);
                                            console.log(
                                                "clicked interest:",
                                                interest.name,
                                            );
                                        }}
                                    >
                                        <span>{interest.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ),
                )}
            </div>
        </section>
    );
}

export default InterestsForm;
