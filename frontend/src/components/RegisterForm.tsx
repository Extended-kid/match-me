import { SyntheticEvent, useState } from "react";
import { API_URL } from "../api";

type User = {
    id: number;
    email: string;
};

type RegisterFormProps = {
    onRegister: (user: User) => void;
};

function RegisterForm({ onRegister }: RegisterFormProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    async function handleRegister(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault();
        // Need to implement email and password Valiadation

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
            <h2>Register</h2>
            <form onSubmit={handleRegister}>
                <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Email"
                />

                <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Password"
                />

                <button type="submit">Register</button>

                <p className="register-message">{message}</p>
            </form>
        </section>
    );
}

export default RegisterForm;
