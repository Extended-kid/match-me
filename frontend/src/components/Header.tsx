import LogoutButton from "./LogoutButton";

type User = {
    id: number;
    email: string;
};

type HeaderProps = {
    title: string;
    user: User | null;
    onLogout: () => void;
};

function Header({ title, user, onLogout }: HeaderProps) {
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
                    <a className="header-button" href="#login-form">
                        Login
                    </a>
                )}
            </div>
        </header>
    );
}

export default Header;
