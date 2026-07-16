type ProfileAvatarProps = {
    userName: string;
    userPictureUrl: string | null;
    className: string;
};

function ProfileAvatar({
    userName,
    userPictureUrl,
    className,
}: ProfileAvatarProps) {
    if (userPictureUrl) {
        return (
            <img
                className={className}
                src={userPictureUrl}
                alt={`${userName} profile avatar`}
            />
        );
    }
    return (
        <div className={`${className} profile-avatar-placeholder`}>
            {(userName || "?").charAt(0).toUpperCase()}
        </div>
    );
}

export default ProfileAvatar;
