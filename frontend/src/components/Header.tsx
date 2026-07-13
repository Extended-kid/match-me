import LogoutButton from "./LogoutButton";
import type { Page, User } from "../types";

type HeaderProps = {
    title: string;
    user: User | null;
    activePage: Page;
    onPageChange: (page: Page) => void;
    onLogout: () => void;
    onLoginClick: () => void;
};

const navItems: { page: Page; label: string }[] = [
    { page: "dashboard", label: "Dashboard" },
    { page: "recommendations", label: "Recommendations" },
    { page: "chats", label: "Chats" },
    { page: "interests", label: "Your interests" },
    { page: "preferences", label: "Partner preferences" },
    { page: "profile", label: "Profile" },
    { page: "test", label: "Test" },
];

function Header({
    title,
    user,
    activePage,
    onPageChange,
    onLogout,
    onLoginClick,
}: HeaderProps) {
    return (
        <header className="app-header">
            <div className="header-title-group">
                <h1 className="title">{title}</h1>
                <div className="user-info-row">
                    <p className="user-info">
                        {user
                            ? `Logged in as: ${user.email}`
                            : "Please sign in to continue."}
                    </p>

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
            </div>
            {user && (
                <nav className="header-nav">
                    {navItems.map((item) => (
                        <button
                            key={item.page}
                            className={
                                activePage === item.page
                                    ? "header-nav-button header-nav-button-active"
                                    : "header-nav-button"
                            }
                            type="button"
                            onClick={() => onPageChange(item.page)}
                        >
                            {item.label}
                        </button>
                    ))}
                </nav>
            )}
            opened page: {activePage}
        </header>
    );
}

export default Header;
