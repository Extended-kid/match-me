import LogoutButton from "./LogoutButton";
import { User } from "../types";

type HeaderProps = {
    title: string;
    user: User | null;
    onLogout: () => void;
    onLoginClick: () => void;
};

function Header({ title, user, onLogout, onLoginClick }: HeaderProps) {
    return (
        <header className="app-header">
            <div className="header-title-group">
                <h1 className="title">{title}</h1>
                <p className="user-info">
                    {user
                        ? `Logged in as: ${user.email}`
                        : "Please sign in to continue."}
                </p>
            </div>

            <div className="header-actions">
                {user ? (
                    <LogoutButton onLogout={onLogout} />
                ) : (
                    <button
                        className="header-button"
                        type="button"
                        onClick={onLoginClick}
                    >
                        Login
                    </button>
                )}
            </div>
        </header>
    );
}

export default Header;
