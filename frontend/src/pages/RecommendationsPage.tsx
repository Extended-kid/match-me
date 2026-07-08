// RecommendationsPage.tsx placeholder component
import { SyntheticEvent, useEffect, useState } from "react";
import { API_URL } from "../api";
import ProfileCard from "../components/ProfileCard";
import type { Profile } from "../types";
import { createPortal } from "react-dom";
import RecommendationCard from "../components/RecommendationCard";
import { useModal } from "../context/ModalProvider";

function display(value: string | number | null | undefined) {
    return value ?? "Not provided";
}

function RecommendationsPage() {
    // Temperary
    const { openProfileModal } = useModal();

    const [lookupId, setLookupId] = useState("");
    const [profile, setProfile] = useState<Profile | null>(null);
    const [message, setMessage] = useState("");
    const [page, setPage] = useState(0);
    const [profileInterests, setProfileInterests] = useState<
        { name: string; importance: number }[]
    >([]);
    const [recommendedIds, setRecommendedIds] = useState<number[]>([]);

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
        setProfile(null);
        setProfileInterests([]);

        const parsedId = Number(lookupId);
        if (!Number.isInteger(parsedId) || parsedId <= 0) {
            setMessage("Enter a valid positive user id");
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/users/${parsedId}/profile`,
                { credentials: "include" },
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Profile not found");
                return;
            }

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

            const interestsResponse = await fetch(
                `${API_URL}/me/interests?type=own`,
                { credentials: "include" },
            );
            const interestsData = await interestsResponse.json();
            setProfileInterests(
                interestsResponse.ok
                    ? interestsData.interests
                          .filter(
                              (i: { interest_type: string }) =>
                                  i.interest_type === "own",
                          )
                          .map((i: { name: string; importance: number }) => ({
                              name: i.name,
                              importance: i.importance,
                          }))
                    : [],
            );
        } catch (error) {
            console.error("Failed to fetch profile:", error);
            setMessage("Request failed. Check console.");
        }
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

            {profile
                ? createPortal(
                      <div
                          className="modal-backdrop"
                          onClick={() => setProfile(null)}
                      >
                          <div
                              className="modal"
                              onClick={(e) => e.stopPropagation()}
                          >
                              <header className="modal-header">
                                  <h3>Profile</h3>
                                  <button
                                      className="modal-close"
                                      onClick={() => setProfile(null)}
                                  >
                                      ✕
                                  </button>
                              </header>
                              <ProfileCard
                                  profile={profile}
                                  display={display}
                                  interests={profileInterests}
                              />
                          </div>
                      </div>,
                      document.body,
                  )
                : null}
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
                                onClick={(fetchedProfile, fetchedInterests) => {
                                    setProfile(fetchedProfile);
                                    setProfileInterests(fetchedInterests);
                                }}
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
        </section>
    );
}

export default RecommendationsPage;
