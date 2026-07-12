import { useState, useEffect } from "react";
import { Profile, RelationshipStatus } from "../types";

type ProfileCardProps = {
    profile: Profile;
    setIsEditing?: (isEditing: boolean) => void;
    display: (value: string | number | null | undefined) => string | number;
    interests?: { name: string; importance: number }[];
    relationshipStatus?: RelationshipStatus;
};

type ProfileActionId =
    "edit" | "connect" | "cancel" | "accept" | "decline" | "message" | "remove";

type ProfileAction = {
    id: ProfileActionId;
    label: string;
    type: "primary" | "secondary";
};

function ProfileCard({
    profile,
    setIsEditing,
    display,
    interests,
    relationshipStatus,
}: ProfileCardProps) {
    // Debug, delete this after all testing
    const [debugRelationshipStatus, setDebugRelationshipStatus] = useState<
        RelationshipStatus | undefined
    >(relationshipStatus);

    useEffect(() => {
        setDebugRelationshipStatus(relationshipStatus);
    }, [relationshipStatus]);
    // Debug, delete this after all testing

    const statusConfig: Record<
        RelationshipStatus,
        {
            label: string;
            icon: string;
            actions?: ProfileAction[];
        }
    > = {
        own: {
            label: "Your profile",
            icon: "👤",
            actions: [
                { id: "edit", label: "✏️ Edit Profile", type: "primary" },
            ],
        },
        recommended: {
            label: "Recommended for you",
            icon: "✨",
            actions: [{ id: "connect", label: "💌 Connect", type: "primary" }],
        },
        request_sent: {
            label: "Request sent",
            icon: "📤",
            actions: [
                { id: "cancel", label: "❌ Cancel Request", type: "secondary" },
            ],
        },
        request_received: {
            label: "Request received",
            icon: "📥",
            actions: [
                { id: "accept", label: "✅ Accept", type: "primary" },
                { id: "decline", label: "❌ Decline", type: "secondary" },
            ],
        },
        connected: {
            label: "Connected",
            icon: "💚",
            actions: [
                { id: "message", label: "💬 Message", type: "primary" },
                { id: "remove", label: "❌ Remove", type: "secondary" },
            ],
        },
        none: {
            label: "Not connected",
            icon: "⚪",
        },
    };

    // const currentStatusConfig = relationshipStatus
    //     ? statusConfig[relationshipStatus]
    //     : null;

    // Debug, delete this after all testing
    const currentStatusConfig = debugRelationshipStatus
        ? statusConfig[debugRelationshipStatus]
        : null;

    const relationshipStatuses: RelationshipStatus[] = [
        "own",
        "recommended",
        "request_sent",
        "request_received",
        "connected",
        "none",
    ];

    function renderDebugStatusButtons() {
        if (!relationshipStatus) {
            return null;
        }

        return (
            <div className="profile-card-debug-status-buttons">
                <strong>Debug buttons</strong>
                {relationshipStatuses.map((status) => (
                    <button
                        key={status}
                        type="button"
                        onClick={() => setDebugRelationshipStatus(status)}
                    >
                        {status}
                    </button>
                ))}
            </div>
        );
    }
    // Debug, delete this after all testing

    const actionHandlers: Record<ProfileActionId, () => void> = {
        edit: () => console.log("edit"),
        connect: () => console.log("connect"),
        cancel: () => console.log("cancel"),
        accept: () => console.log("accept"),
        decline: () => console.log("decline"),
        message: () => console.log("message"),
        remove: () => console.log("remove"),
    };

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

    function renderActionButton() {
        if (!currentStatusConfig || !currentStatusConfig.actions) {
            return null;
        }

        const actions = currentStatusConfig.actions;

        return actions.length === 1 ? (
            <div className="profile-card-action-button-container">
                <button
                    type="button"
                    className={`profile-card-action-button 
                        profile-card-action-button-${actions[0].type}`}
                    onClick={actionHandlers[actions[0].id]}
                >
                    {actions[0].label}
                </button>
            </div>
        ) : (
            <div className="profile-card-action-button-container">
                <button
                    type="button"
                    className={`profile-card-action-button 
                        profile-card-action-button-${actions[0].type}`}
                    onClick={actionHandlers[actions[0].id]}
                >
                    {actions[0].label}
                </button>
                <button
                    type="button"
                    className={`profile-card-action-button
                        profile-card-action-button-${actions[1].type}`}
                    onClick={actionHandlers[actions[1].id]}
                >
                    {actions[1].label}
                </button>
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
            {setIsEditing && (
                <button type="button" onClick={() => setIsEditing(true)}>
                    Edit profile
                </button>
            )}
            {renderDebugStatusButtons()}
        </div>
    );
}

export default ProfileCard;
