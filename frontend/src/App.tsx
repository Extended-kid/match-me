import { useEffect, useState } from "react";
import { API_URL } from "./api";
import { socket } from "./socket";

import Header from "./components/Header";
import ModalProvider from "./context/ModalProvider";
import AuthModal from "./components/AuthModal";

import RecommendationsPage from "./pages/RecommendationsPage";
import ChatsPage from "./pages/ChatsPage";
import InterestsPage from "./pages/InterestsPage";
import PartnerPreferencesPage from "./pages/PartnerPreferencesPage";
import ProfilePage from "./pages/ProfilePage";
import TestPage from "./pages/TestPage";
import Dashboard from "./pages/Dashboard";

import type { User, Profile, Page, UserLocationResponse } from "./types";

// TypeScript may complain about missing type declarations for this side-effect CSS import.
// @ts-ignore
import "./App.css";

function App() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [activePage, setActivePage] = useState<Page>("dashboard");
    const [openChatId, setOpenChatId] = useState<number | null>(null);
    const [hasUnreadMessages, setHasUnreadMessages] = useState<boolean>(false);
    const [incomingRequestsCount, setIncomingRequestsCount] = useState(0);
    const [connectionsUpdateTrigger, setConnectionsUpdateTrigger] = useState(0);
    const [hasLocation, setHasLocation] = useState(false);

    const hasCompleteProfile = Boolean(profile?.isComplete);
    const hasPreferredGenders =
        Array.isArray(profile?.preferredGenders) &&
        profile.preferredGenders.length > 0;

    const isUserSetupComplete =
        hasCompleteProfile && hasPreferredGenders && location;

    function handleOpenChat(chatId: number) {
        setOpenChatId(chatId);
        setActivePage("chats");
        setHasUnreadMessages(false);
    }

    function handlePageChange(page: Page) {
        setActivePage(page);

        if (page === "chats") {
            setHasUnreadMessages(false);
        }
    }

    function handleConnectionRequestsUpdated() {
        loadIncomingRequestsCount();
        setConnectionsUpdateTrigger((previous) => previous + 1);
    }

    async function loadUserLocation() {
        try {
            if (!currentUser || !profile) {
                return;
            }

            const response = await fetch(`${API_URL}/locations/`, {
                credentials: "include",
            });

            if (response.status === 404) {
                setHasLocation(false);
                return;
            }

            if (!response.ok) {
                throw new Error("Failde to load user location");
            }

            const data: UserLocationResponse = await response.json();

            setHasLocation(Boolean(data.location));
        } catch (error) {
            console.error("Failde to load user location", error);
            setHasLocation(false);
        }
    }

    async function loadIncomingRequestsCount() {
        try {
            const response = await fetch(`${API_URL}/connections/incoming`, {
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error("Failed to load IncomingRequests");
            }

            const data = await response.json();

            setIncomingRequestsCount(data.requests.length);
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        if (!currentUser) return;

        const currentUserId = currentUser.id;

        loadIncomingRequestsCount();

        function handleConnect() {
            socket.emit("join_user", currentUserId);
        }

        function handleUnreadMessageUpdate() {
            setHasUnreadMessages(true);
        }

        socket.on("connect", handleConnect);

        socket.on("unread_messages_update", handleUnreadMessageUpdate);
        socket.on(
            "connection_requests_updated",
            handleConnectionRequestsUpdated,
        );

        socket.connect();

        return () => {
            socket.off("connect", handleConnect);
            socket.off("unread_messages_update", handleUnreadMessageUpdate);
            socket.off(
                "connection_requests_updated",
                handleConnectionRequestsUpdated,
            );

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
        setOpenChatId(null);
        setHasUnreadMessages(false);
        setIncomingRequestsCount(0);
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

        if (!isUserSetupComplete) {
            return (
                <ProfilePage
                    profile={profile}
                    onProfileSaved={setProfile}
                    forceEditing={true}
                />
            );
        }

        if (activePage === "dashboard") {
            return (
                <Dashboard
                    connectionsUpdateTrigger={connectionsUpdateTrigger}
                />
            );
        }

        if (activePage === "recommendations") {
            return <RecommendationsPage />;
        }

        if (activePage === "chats") {
            return (
                <ChatsPage
                    currentUser={currentUser}
                    openChatId={openChatId}
                    onOpenChat={handleOpenChat}
                />
            );
        }

        if (activePage === "interests") {
            return <InterestsPage />;
        }

        if (activePage === "preferences") {
            return <PartnerPreferencesPage />;
        }

        if (activePage === "profile") {
            return (
                <ProfilePage
                    profile={profile}
                    onProfileSaved={setProfile}
                    forceEditing={false}
                />
            );
        }

        if (activePage === "test") {
            return <TestPage />;
        }

        return (
            <Dashboard connectionsUpdateTrigger={connectionsUpdateTrigger} />
        );
    }

    if (isLoading) {
        return <p>Loading...</p>;
    }

    return (
        <ModalProvider onMessage={handleOpenChat}>
            <main
                className={activePage === "chats" ? "main main-chats" : "main"}
            >
                <Header
                    title="Match Me"
                    user={currentUser}
                    activePage={activePage}
                    onPageChange={handlePageChange}
                    onLogout={handleLogout}
                    onLoginClick={() => setIsAuthModalOpen(true)}
                    hasUnreadMessages={hasUnreadMessages}
                    onReadMessages={() => setHasUnreadMessages(false)}
                    incomingRequestsCount={incomingRequestsCount}
                />

                {renderPage()}

                {isAuthModalOpen && (
                    <AuthModal
                        onClose={() => setIsAuthModalOpen(false)}
                        onLogin={() => {
                            setIsAuthModalOpen(false);
                            checkAuth();
                        }}
                    />
                )}
            </main>
        </ModalProvider>
    );
}

export default App;
