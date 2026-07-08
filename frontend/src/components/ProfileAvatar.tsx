type ProvileAvatarProps = {
    userName: string;
    userPictureUrl: string | null;
    className: string;
};

function ProfileAvatar({
    userName,
    userPictureUrl,
    className,
}: ProvileAvatarProps) {
    return <div>Profile Avatar</div>;
}

export default ProfileAvatar;
