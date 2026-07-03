import { useEffect, useState } from "react";
import { API_URL } from "../api";
import type { Interest, UserInterest } from "../types";
import { createPortal } from "react-dom";

type InterestType = "own" | "wanted";

type InterestSectionProps = {
    title: string;
    description: string;
    interestType: InterestType;
    submitText: string;
};

// Reusable section for both:
// "own" = user's own interests
// "wanted" = interests user wants to see in a partner
function InterestSection({
    title,
    description,
    interestType,
    submitText,
}: InterestSectionProps) {
    const [allInterests, setAllInterests] = useState<Interest[]>([]);
    const [selectedInterests, setSelectedInterests] = useState<UserInterest[]>(
        [],
    );
    const [openCategory, setOpenCategory] = useState<string | null>(null);
    const [selectedInterest, setSelectedInterest] = useState<Interest | null>(
        null,
    );
    const [rating, setRating] = useState<number>(0);
    const [hoverRating, setHoverRating] = useState<number | null>(null);
    const [message, setMessage] = useState("");

    // Group all interests by category so we can render expandable category cards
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

    // Open selected category, or close it if it is already open
    function toggleCategory(category: string) {
        setOpenCategory((currentCategory) =>
            currentCategory === category ? null : category,
        );
    }

    // Load interests already selected by the user for current section type:
    // own or wanted
    async function loadSelectedInterests() {
        try {
            const response = await fetch(
                `${API_URL}/me/interests?type=${interestType}`,
                {
                    credentials: "include",
                },
            );

            const data: { interests: UserInterest[] } = await response.json();

            if (!response.ok) {
                setMessage("Failed to load interests");
                return;
            }

            setSelectedInterests(
                data.interests.filter(
                    (interest) => interest.interest_type === interestType,
                ),
            );
        } catch (error) {
            console.error("Failed to load interests:", error);
            setMessage("Request failed");
        }
    }

    // Save selected interest with importance rating
    async function addInterest(interestId: number, importance: number) {
        const response = await fetch(`${API_URL}/me/interests`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                interestId,
                importance,
                interestType,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            setMessage(data.message || "Failed to add interest");
            return;
        }

        setSelectedInterest(null);
        setRating(0);
        setHoverRating(null);
        loadSelectedInterests();
    }

    // Delete selected interest from current section type
    async function handleDelete(interestId: number) {
        const response = await fetch(
            `${API_URL}/me/interests/${interestId}?type=${interestType}`,
            {
                method: "DELETE",
                credentials: "include",
            },
        );

        const data = await response.json();

        if (!response.ok) {
            setMessage(data.message || "Failed to delete interest");
            return;
        }

        loadSelectedInterests();
    }

    // Load available interests and user's selected interests when component mounts
    // or when interestType changes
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
                console.error("Failed to load all interests:", error);
                setMessage("Request failed");
            }
        }

        loadAllInterests();
        loadSelectedInterests();
    }, [interestType]);

    return (
        <section className="interests-form">
            {/* Modal window for selected interest rating */}
            {selectedInterest &&
                createPortal(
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
                                How important is this to you?
                            </div>

                            <div className="star-container">
                                <div className="stars-row">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            className={`star-button ${
                                                star <= (hoverRating ?? rating)
                                                    ? "star-button-active"
                                                    : ""
                                            }`}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            onMouseEnter={() =>
                                                setHoverRating(star)
                                            }
                                            onMouseLeave={() =>
                                                setHoverRating(null)
                                            }
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>

                                <div className="rating-hint">
                                    ⭐ 1 = Not important · 5 = Very important
                                </div>

                                <div className="modal-actions">
                                    <button
                                        className="modal-rating-close-secondary"
                                        type="button"
                                        onClick={() =>
                                            setSelectedInterest(null)
                                        }
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        className={`rating-submit ${
                                            rating === 0
                                                ? "rating-submit-disabled"
                                                : ""
                                        }`}
                                        type="button"
                                        disabled={rating === 0}
                                        onClick={() =>
                                            addInterest(
                                                selectedInterest.id,
                                                rating,
                                            )
                                        }
                                    >
                                        ➕ {submitText}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>,
                    document.body,
                )}

            <h2>{title}</h2>
            <p>{description}</p>

            {selectedInterests.map((interest) => (
                <button
                    className="interest-container"
                    key={interest.id}
                    type="button"
                >
                    {interest.name} {interest.importance}
                    <button
                        className="interest-close"
                        type="button"
                        onClick={() => handleDelete(interest.id)}
                    >
                        ×
                    </button>
                </button>
            ))}

            {message && <p>{message}</p>}

            <h3>Choose interests</h3>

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

export default InterestSection;
