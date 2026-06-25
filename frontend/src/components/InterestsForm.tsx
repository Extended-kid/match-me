import { useEffect, useState } from "react";
import { API_URL } from "../api";
import type { Interest } from "../types";

type InterestsFormProps = {
    onSubmit?: (interests: Interest[]) => void;
};

function InterestsForm({ onSubmit }: InterestsFormProps) {
    const [allInterests, setAllInterests] = useState<Interest[]>([]);
    const [message, setMessage] = useState("");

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
    }, []);

    return (
        <section className="interests-form">
            <h2>Interests</h2>

            {message && <p>{message}</p>}

            <ul>
                {allInterests.map((interest) => (
                    <li key={interest.id}>
                        {interest.name} — {interest.category}
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default InterestsForm;