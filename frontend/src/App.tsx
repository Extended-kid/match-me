import { useEffect, useState } from "react";
import { API_URL } from "./api";

import LoginForm from "./components/LoginForm";
import LogoutButton from "./components/LogoutButton";
import ProfileForm from "./components/ProfileForm";
import UserList from "./components/UserList";

import "./App.css";

type User = {
    id: number;
    email: string;
};

function App() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function checkAuth() {
            try {
                const response = await fetch(`${API_URL}/auth/me`, {
                    credentials: "include",
                });

                const data = await response.json();

                if (!response.ok || !data.user) {
                    setCurrentUser(null);
                    return;
                }

                setCurrentUser(data.user);
            } catch (error) {
                console.error("Auth check failed:", error);
                setCurrentUser(null);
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
            <header>
                <h1 className="title">Match Me</h1>

                {currentUser && (
                    <LogoutButton onLogout={() => setCurrentUser(null)} />
                )}
            </header>

            {!currentUser && (
                <LoginForm onLogin={(user) => setCurrentUser(user)} />
            )}

            {currentUser && (
                <>
                    <p>Logged in as: {currentUser.email}</p>
                    <ProfileForm />
                    <UserList />
                </>
            )}
        </main>
    );
}

export default App;