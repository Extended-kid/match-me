import { useEffect, useState } from "react";
import { API_URL } from "./api";

import Header from "./components/Header";
import LoginForm from "./components/LoginForm";
import ProfileForm from "./components/ProfileForm";
import UserList from "./components/UserList";

// TypeScript may complain about missing type declarations for this side-effect CSS import.
// @ts-ignore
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
            <Header
                title="Match Me"
                user={currentUser}
                onLogout={() => setCurrentUser(null)}
            /> 

            {!currentUser && (
                <LoginForm onLogin={(user) => setCurrentUser(user)} />
            )}

            {currentUser && (
                <>
                    <ProfileForm />
                    <UserList />
                </>
            )}
        </main>
    );
}

export default App;
