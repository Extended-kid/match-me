import { useEffect, useState } from "react";
import { API_URL } from "./api";

import Header from "./components/Header";
import AuthForms from "./components/AuthForms";
import ProfileForm from "./components/ProfileForm";
import Dashboard from "./components/Dashboard";
import { User, Profile } from "./types";

// TypeScript may complain about missing type declarations for this side-effect CSS import.
// @ts-ignore
import "./App.css";

function App() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isInterestsOpen, setIsInterestsOpen] = useState(false);

    const canShowInterests =
        currentUser !== null && profile?.isComplete === true;

    useEffect(() => {
        async function checkAuth() {
            try {
                const response = await fetch(`${API_URL}/auth/me`, {
                    credentials: "include",
                });

                const data = await response.json();

                if (!response.ok || !data.user) {
                    setCurrentUser(null);
                    setProfile(null);
                    return;
                }

                setCurrentUser(data.user);

                const profileResponse = await fetch(`${API_URL}/profile`, {
                    credentials: "include",
                });

                const profileData = await profileResponse.json();

                if (profileResponse.ok) {
                    setProfile(profileData.profile);
                }
            } catch (error) {
                console.error("Auth check failed:", error);
                setCurrentUser(null);
                setProfile(null);
            } finally {
                setIsLoading(false);
            }
        }

        checkAuth();
    }, []);

    if (isLoading) {
        return <p>Loading...</p>;
    }

    return (
        <main className="main">
            {/* Header */}
            <Header
                title="Match Me"
                user={currentUser}
                onLogout={() => {
                    setCurrentUser(null);
                    setProfile(null);
                }}
                onLoginClick={() => setIsAuthModalOpen(true)}
            />

            {/* Profile / Dashboard section */}
            {currentUser && (
                <section className="profile-section">
                    {profile?.isComplete ? (
                        <Dashboard />
                    ) : (
                        <>
                            <h2>Profile</h2>
                            <ProfileForm
                                onProfileSaved={(savedProfile) =>
                                    setProfile(savedProfile)
                                }
                            />
                        </>
                    )}
                </section>
            )}

            {/* Modal window of AuthForms */}
            {!currentUser && isAuthModalOpen && (
                <div className="modal-backdrop">
                    <div className="modal">
                        <button
                            className="modal-close"
                            type="button"
                            onClick={() => setIsAuthModalOpen(false)}
                        >
                            ×
                        </button>

                        <AuthForms
                            onLogin={(user) => {
                                setCurrentUser(user);
                                setIsAuthModalOpen(false);
                            }}
                        />
                    </div>
                </div>
            )}
        </main>
    );
}

export default App;
