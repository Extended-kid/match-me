import { SyntheticEvent, useState } from "react";
import { API_URL } from "../api";
import { User } from "../types";

type LoginFormProps = {
    onLogin: (user: User) => void;
};

function LoginForm({ onLogin }: LoginFormProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    async function handleLogin(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault();

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            const data = await response.json();

            console.log("Login responce:", response.status, data);

            if (!response.ok) {
                setMessage(data.message || "Failed to login");
                return;
            }

            const meResponse = await fetch(`${API_URL}/auth/me`, {
                credentials: "include",
            });

            const meData = await meResponse.json();
            console.log("Current user:", meData);
            setMessage("Logged in!");
            onLogin(meData.user);
        } catch (error) {
            console.error("Login request failed:", error);
            setMessage("Login failed.");
        }
    }

    return (
        <section id="login-form" className="login-form">
            <h2 className="auth-title">Login</h2>
            <form className="auth-form-fields" onSubmit={handleLogin}>
                <input
                    className="auth-input"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Email"
                />

                <input
                    className="auth-input"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Password"
                />

                <button className="auth-submit-button" type="submit">
                    Sign In
                </button>

                <p className="auth-message">{message}</p>
            </form>
        </section>
    );
}

export default LoginForm;
