import { Profile } from "../types";

function ProfileCard({
    profile,
    setIsEditing,
    display,
    interests,
}: {
    profile: Profile;
    setIsEditing?: (isEditing: boolean) => void;
    display: (value: string | number | null | undefined) => string | number;
    interests?: { name: string; importance: number }[];
}) {
    return (
        <div className="profile-summary">
            {profile.profilePictureUrl ? (
                <img
                    className="profile-avatar"
                    src={profile.profilePictureUrl}
                    alt={`${display(profile.name)} profile`}
                />
            ) : (
                <div className="profile-avatar profile-avatar-placeholder">
                    {display(profile.name).toString().charAt(0).toUpperCase() ||
                        "?"}
                </div>
            )}
            <p>
                <strong>Name:</strong> {display(profile.name)}
            </p>
            <p>
                <strong>Age:</strong> {display(profile.age)}
            </p>
            <p>
                <strong>City:</strong> {display(profile.city)}
            </p>
            <p>
                <strong>Gender:</strong> {display(profile.gender)}
            </p>
            <p>
                <strong>About me:</strong> {display(profile.aboutMe)}
            </p>
            {interests && interests.length > 0 && (
                <div>
                    <strong>Interests:</strong>
                    <div className="recommendation-card-interests">
                        {interests.map((interest) => (
                            <span
                                key={interest.name}
                                className="recommendation-card-tag"
                            >
                                {interest.name}{" "}
                                {"★".repeat(interest.importance)}
                                {"☆".repeat(5 - interest.importance)}
                            </span>
                        ))}
                    </div>
                </div>
            )}
            {setIsEditing && (
                <button type="button" onClick={() => setIsEditing(true)}>
                    Edit profile
                </button>
            )}
        </div>
    );
}

export default ProfileCard;
