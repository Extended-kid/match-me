import { useState } from "react";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";

type User = {
    id: number;
    email: string;
};

type AuthFormsProps = {
    onLogin: (user: User) => void;
};

type AuthMode = "login" | "register";

function AuthForms({ onLogin }: AuthFormsProps) {
    const [authMode, setAuthMode] = useState<AuthMode>("login");

    return (
        <section className="auth-forms">
            {authMode === "login" ? (
                <LoginForm onLogin={onLogin} />
            ) : (
                <RegisterForm onRegister={onLogin} />
            )}

            <button
                type="button"
                onClick={() =>
                    setAuthMode(authMode === "login" ? "register" : "login")
                }
            >
                {authMode === "login"
                    ? "Need an account? Register"
                    : "Already have an account? Login"}
            </button>
        </section>
    );
}

export default AuthForms;