type ProfileAvatarProps = {
    userName: string;
    userPictureUrl: string | null;
    className: string;
    onClick?: () => void;
};

function ProfileAvatar({
    userName,
    userPictureUrl,
    className,
    onClick,
}: ProfileAvatarProps) {
    if (userPictureUrl) {
        return (
            <img
                className={className}
                src={userPictureUrl}
                alt={`${userName} profile avatar`}
                onClick={onClick}
            />
        );
    }
    return (
        <div
            className={`${className} profile-avatar-placeholder`}
            onClick={onClick}
        >
            {(userName || "?").charAt(0).toUpperCase()}
        </div>
    );
}

export default ProfileAvatar;
