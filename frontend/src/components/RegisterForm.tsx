import { SyntheticEvent, useState } from "react";
import { API_URL } from "../api";
import { User } from "../types";

type RegisterFormProps = {
    onRegister: (user: User) => void;
};

function RegisterForm({ onRegister }: RegisterFormProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    async function handleRegister(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault();

        // Email and password validation
        if (!email.trim()) {
            setMessage("Email is required.");
            return;
        }

        if (!password.trim()) {
            setMessage("Password is required.");
            return;
        }

        if (!email.includes("@")) {
            setMessage("Please enter a valid email address.");
            return;
        }

        if (password.length < 6) {
            setMessage("Password must be at least 6 characters long.");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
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

            console.log("Register responce:", response.status, data);

            if (!response.ok) {
                setMessage(data.message || "Failed to register");
                return;
            }

            console.log("Current user:", data.user);
            setMessage("Registered successfully");
            onRegister(data.user);
        } catch (error) {
            console.error("Register request failed:", error);
            setMessage("Register failed.");
        }
    }

    return (
        <section id="register-form" className="register-form">
            <h2 className="auth-title">Register</h2>
            <form className="auth-form-fields" onSubmit={handleRegister}>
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
                    Register
                </button>

                <p className="auth-message">{message}</p>
            </form>
        </section>
    );
}

export default RegisterForm;
