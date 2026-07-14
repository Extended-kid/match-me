import { useEffect, useState } from "react";
import { Profile, RelationshipStatus } from "../types";
import * as profileActions from "../api/profileActions";

type ProfileCardProps = {
    profile: Profile;
    setIsEditing?: (isEditing: boolean) => void;
    display: (value: string | number | null | undefined) => string | number;
    interests?: { name: string; importance: number }[];
    relationshipStatus?: RelationshipStatus;
    requestId?: number;
    onMessage?: (chatId: number) => void;
};

type ProfileActionId =
    "edit" | "connect" | "cancel" | "accept" | "decline" | "message" | "remove";

type ProfileAction = {
    id: ProfileActionId;
    label: string;
    type: "primary" | "secondary";
};

type CurrentStatusConfig = {
    label: string;
    icon: string;
    actions?: ProfileAction[];
};

function ProfileCard({
    profile,
    setIsEditing,
    display,
    interests,
    relationshipStatus,
    requestId,
    onMessage,
}: ProfileCardProps) {
    const statusConfig: Record<RelationshipStatus, CurrentStatusConfig> = {
        own: {
            label: "Your profile",
            icon: "👤",
            actions: [
                {
                    id: "edit",
                    label: "✏️ Edit Profile",
                    type: "primary",
                },
            ],
        },
        recommended: {
            label: "Recommended for you",
            icon: "✨",
            actions: [
                {
                    id: "connect",
                    label: "💌 Connect",
                    type: "primary",
                },
            ],
        },
        request_sent: {
            label: "Request sent",
            icon: "📤",
            actions: [
                {
                    id: "cancel",
                    label: "❌ Cancel Request",
                    type: "secondary",
                },
            ],
        },
        request_received: {
            label: "Request received",
            icon: "📥",
            actions: [
                {
                    id: "accept",
                    label: "✅ Accept",
                    type: "primary",
                },
                {
                    id: "decline",
                    label: "❌ Decline",
                    type: "secondary",
                },
            ],
        },
        connected: {
            label: "Connected",
            icon: "💚",
            actions: [
                {
                    id: "message",
                    label: "💬 Message",
                    type: "primary",
                },
                {
                    id: "remove",
                    label: "❌ Remove",
                    type: "secondary",
                },
            ],
        },
        none: {
            label: "Not connected",
            icon: "⚪",
        },
    };

    const [currentRelationshipStatus, setCurrentRelationshipStatus] = useState<
        RelationshipStatus | undefined
    >(relationshipStatus);

    // Keep the local status in sync when the parent provides a new value.
    useEffect(() => {
        setCurrentRelationshipStatus(relationshipStatus);
    }, [relationshipStatus]);

    const currentStatusConfig = currentRelationshipStatus
        ? statusConfig[currentRelationshipStatus]
        : null;

    // Run the related API action and update the currently displayed status.
    const actionHandlers: Record<ProfileActionId, () => void> = {
        edit: () => console.log("edit"),

        connect: async () => {
            await profileActions.sendConnectionRequest(profile.id);
            setCurrentRelationshipStatus("request_sent");
        },

        cancel: async () => {
            if (requestId === undefined) {
                return;
            }

            await profileActions.deleteConnectionRequest(requestId);
            setCurrentRelationshipStatus("recommended");
        },

        accept: async () => {
            await profileActions.acceptConnectionRequest(profile.id);
            setCurrentRelationshipStatus("connected");
        },

        decline: async () => {
            if (requestId === undefined) {
                return;
            }

            await profileActions.declineConnectionRequest(requestId);
            setCurrentRelationshipStatus("none");
        },

        message: async () => {
            const { chatId } = await profileActions.getOrCreateChat(profile.id);
            onMessage?.(chatId);
        },

        remove: async () => {
            await profileActions.deleteUserFromConnections(profile.id);
            setCurrentRelationshipStatus("none");
        },
    };

    // Render the badge for the current relationship status.
    function renderStatusBadge() {
        if (!currentStatusConfig) {
            return null;
        }

        return (
            <div className="status-badge">
                <span className="status-badge-label">
                    {currentStatusConfig.label}
                </span>

                <span className="status-badge-icon">
                    {currentStatusConfig.icon}
                </span>
            </div>
        );
    }

    // Render the actions configured for the current relationship status.
    function renderActionButton() {
        if (!currentStatusConfig?.actions) {
            return null;
        }

        const actions = currentStatusConfig.actions;

        return (
            <div className="profile-card-action-button-container">
                {actions.map((action) => (
                    <button
                        key={action.id}
                        type="button"
                        className={`profile-card-action-button profile-card-action-button-${action.type}`}
                        onClick={actionHandlers[action.id]}
                    >
                        {action.label}
                    </button>
                ))}
            </div>
        );
    }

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

            {renderStatusBadge()}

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

            {renderActionButton()}

            {/* Kept temporarily for existing ProfileCard usages. */}
            {setIsEditing && (
                <button type="button" onClick={() => setIsEditing(true)}>
                    Edit profile
                </button>
            )}
        </div>
    );
}

export default ProfileCard;
