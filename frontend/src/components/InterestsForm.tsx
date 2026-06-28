import { useEffect, useState } from "react";
import { API_URL } from "../api";
import type { Interest, UserInterest } from "../types";

type InterestsFormProps = {
    onSubmit?: (interests: Interest[]) => void;
};

function InterestsForm({ onSubmit }: InterestsFormProps) {
    const [allInterests, setAllInterests] = useState<Interest[]>([]);
    const [userInterests, setUserInterests] = useState<UserInterest[]>([]);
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

        async function loadUserInterests() {
            try {
                const response = await fetch(`${API_URL}/me/interests`, {
                    credentials: "include",
                });

                 const data: { interests: UserInterest[] } = await response.json()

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

        loadAllInterests();
        loadUserInterests();
    }, []);

    console.log("all interests:", allInterests);
    console.log("user interests:", userInterests);

    return (
        <section className="interests-form">
            <h2>Your Interests</h2>
            <button>Add interest</button>
            {userInterests.map((UserInterest) => (
                <button key={UserInterest.id} type="button">
                    {UserInterest.name}
                    {UserInterest.importance}
                </button>
            ))}
            
            {message && <p>{message}</p>}

            <h2>Interests</h2>
            

            {Object.entries(interestsByCategory).map(
                ([category, interests]) => (
                    <div key={category}>
                        <h3>{category}</h3>

                        {interests.map((interest) => (
                            <button className="interest-button" key={interest.id} type="button">
                                <span className="interest-button-text">{interest.name}</span>
                            </button>
                        ))}
                    </div>
                ),
            )}
        </section>
    );
}

export default InterestsForm;
