import { useEffect, useState } from "react";
import { API_URL } from "./api";
import { socket } from "./socket";

import Header from "./components/Header";
import AuthForms from "./components/AuthForms";
import Dashboard from "./components/Dashboard";

import RecommendationsPage from "./pages/RecommendationsPage";
import ChatsPage from "./pages/ChatsPage";
import InterestsPage from "./pages/InterestsPage";
import PartnerPreferencesPage from "./pages/PartnerPreferencesPage";
import ProfilePage from "./pages/ProfilePage";
import TestPage from "./pages/TestPage";

import type { User, Profile, Page } from "./types";

// TypeScript may complain about missing type declarations for this side-effect CSS import.
// @ts-ignore
import "./App.css";

function App() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [activePage, setActivePage] = useState<Page>("dashboard");

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        if (!currentUser) return;

        socket.connect();

        return () => {
            socket.disconnect();
        };
    }, [currentUser]);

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
            } else {
                setProfile(null);
            }
        } catch (error) {
            console.error("Auth check failed:", error);
            setCurrentUser(null);
            setProfile(null);
        } finally {
            setIsLoading(false);
        }
    }

    function handleLogout() {
        socket.disconnect();

        setCurrentUser(null);
        setProfile(null);
        setActivePage("dashboard");
    }

    function renderPage() {
        if (!currentUser) {
            return (
                <section className="welcome-section">
                    <h2>Welcome to Match Me</h2>
                    <p>Please log in or register to continue.</p>
                </section>
            );
        }

        if (!profile?.isComplete) {
            return (
                <ProfilePage profile={profile} onProfileSaved={setProfile} />
            );
        }

        if (activePage === "dashboard") {
            return <Dashboard />;
        }

        if (activePage === "recommendations") {
            return <RecommendationsPage />;
        }

        if (activePage === "chats") {
            return <ChatsPage />;
        }

        if (activePage === "interests") {
            return <InterestsPage />;
        }

        if (activePage === "preferences") {
            return <PartnerPreferencesPage />;
        }

        if (activePage === "profile") {
            return (
                <ProfilePage profile={profile} onProfileSaved={setProfile} />
            );
        }

        if (activePage === "test") {
            return <TestPage />;
        }

        return <Dashboard />;
    }

    if (isLoading) {
        return <p>Loading...</p>;
    }

    return (
        <>
            <main className="main">
                <Header
                    title="Match Me"
                    user={currentUser}
                    activePage={activePage}
                    onPageChange={setActivePage}
                    onLogout={handleLogout}
                    onLoginClick={() => setIsAuthModalOpen(true)}
                />

                {renderPage()}
            </main>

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
                            onLogin={() => {
                                setIsAuthModalOpen(false);
                                checkAuth();
                            }}
                        />
                    </div>
                </div>
            )}
        </>
    );
}

export default App;
