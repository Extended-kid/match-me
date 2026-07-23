import { useEffect, useState } from "react";
import { Profile, RelationshipStatus } from "../../types";
import * as profileActions from "../../api/profileActions";

type ProfileCardProps = {
    profile: Profile;
    isOnline: boolean;
    setIsEditing?: (isEditing: boolean) => void;
    display: (value: string | number | null | undefined) => string | number;
    interests?: { name: string; importance: number }[];
    relationshipStatus?: RelationshipStatus;
    requestId?: number | null;
    onEdit?: () => void;
    onMessage?: (chatId: number) => void;
    onNotInterested?: (userId: number) => Promise<void> | void;
};

type ProfileActionId =
    | "edit"
    | "connect"
    | "notInterested"
    | "cancel"
    | "accept"
    | "decline"
    | "message"
    | "remove";

type ProfileAction = {
    id: ProfileActionId;
    label: string;
    type: "success" | "primary" | "secondary";
};

type CurrentStatusConfig = {
    label: string;
    icon: string;
    className: string;
    actions?: ProfileAction[];
};

const STATUS_CONFIG: Record<RelationshipStatus, CurrentStatusConfig> = {
    own: {
        label: "Your profile",
        icon: "👤",
        className: "own",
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
        className: "recommended",
        actions: [
            {
                id: "connect",
                label: "💌 Connect",
                type: "primary",
            },
            {
                id: "notInterested",
                label: "👎 Not Interested",
                type: "secondary",
            },
        ],
    },
    request_sent: {
        label: "Request sent",
        icon: "📤",
        className: "request-sent",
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
        className: "request-received",
        actions: [
            {
                id: "accept",
                label: "✅ Accept",
                type: "success",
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
        className: "connected",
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
        className: "none",
    },
};

function ProfileCard({
    profile,
    isOnline,
    setIsEditing,
    display,
    interests,
    relationshipStatus,
    requestId,
    onEdit,
    onMessage,
    onNotInterested,
}: ProfileCardProps) {
    const className = "profile-card";

    const [currentRelationshipStatus, setCurrentRelationshipStatus] = useState<
        RelationshipStatus | undefined
    >(relationshipStatus);

    const [currentRequestId, setCurrentRequestId] = useState<number | null>(
        requestId ?? null,
    );

    const currentStatusConfig = currentRelationshipStatus
        ? STATUS_CONFIG[currentRelationshipStatus]
        : null;

    const actionHandlers: Record<ProfileActionId, () => void> = {
        edit: () => setIsEditing?.(true),

        connect: async () => {
            const result = await profileActions.sendConnectionRequest(
                profile.id,
            );
            setCurrentRequestId(result?.request.id ?? null);
            setCurrentRelationshipStatus("request_sent");
        },

        cancel: async () => {
            if (currentRequestId == null) return;

            await profileActions.deleteConnectionRequest(currentRequestId);
            setCurrentRequestId(null);
            setCurrentRelationshipStatus("recommended");
        },

        accept: async () => {
            await profileActions.acceptConnectionRequest(profile.id);
            setCurrentRelationshipStatus("connected");
        },

        notInterested: async () => {
            const isConfirmed = window.confirm(
                "Are you sure? We won't show you this card again.",
            );

            if (!isConfirmed) {
                return;
            }

            try {
                await onNotInterested?.(profile.id);
            } catch (error) {
                console.error("Failed to dismiss recommendation:", error);
            }
        },

        decline: async () => {
            if (requestId == null) {
                return;
            }

            await profileActions.declineConnectionRequest(requestId);
            setCurrentRelationshipStatus("none");
        },

        message: async () => {
            try {
                const { chatId } = await profileActions.getOrCreateChat(
                    profile.id,
                );
                if (typeof chatId === "number") {
                    onMessage?.(chatId);
                }
            } catch (error) {
                console.error("Failed to open chat:", error);
            }
        },

        remove: async () => {
            const confirmed = window.confirm("Remove connection?");
            if (!confirmed) return;

            try {
                await profileActions.deleteUserFromConnections(profile.id);
                setCurrentRelationshipStatus("none");

                const { chatId } = await profileActions.getOrCreateChat(
                    profile.id,
                );
                if (chatId) {
                    await profileActions.deleteChat(chatId);
                }
            } catch (err) {
                console.error(err);
            }
        },
    };

    function renderStatusBadge() {
        if (!currentStatusConfig) {
            return null;
        }

        return (
            <div
                className={`status-badge status-badge-${currentStatusConfig.className}`}
            >
                <span className="status-badge-icon">
                    {currentStatusConfig.icon}
                </span>
                <span className="status-badge-label">
                    {currentStatusConfig.label}
                </span>
            </div>
        );
    }

    function renderActionButton() {
        if (!currentStatusConfig?.actions) {
            return null;
        }

        const actions = currentStatusConfig.actions;

        return (
            <div
                className={`${className}-action-button-container ${
                    actions.length === 1
                        ? `${className}-action-button-container-single`
                        : ""
                }`}
            >
                {actions.map((action) => (
                    <button
                        key={action.id}
                        type="button"
                        className={`${className}-action-button
                                     ${className}-action-button-${action.type}`}
                        onClick={actionHandlers[action.id]}
                    >
                        {action.label}
                    </button>
                ))}
            </div>
        );
    }

    useEffect(() => {
        setCurrentRelationshipStatus(relationshipStatus);
    }, [relationshipStatus]);

    useEffect(() => {
        setCurrentRequestId(requestId ?? null);
    }, [requestId]);

    return (
        <div className="profile-summary">
            <div className={`${className}-header`}>
                <button
                    type="button"
                    className="profile-edit-button"
                    onClick={onEdit}
                >
                    edit
                </button>
                {profile.profilePictureUrl ? (
                    <img
                        className={`profile-avatar ${className}-image`}
                        src={profile.profilePictureUrl}
                        alt={`${display(profile.name)} profile`}
                    />
                ) : (
                    <div
                        className={`profile-avatar profile-avatar-placeholder ${className}-placeholder`}
                    >
                        {display(profile.name)
                            .toString()
                            .charAt(0)
                            .toUpperCase() || "?"}
                    </div>
                )}

                <div className={`${className}-header-content`}>
                    <div className={`${className}-name-wrapper`}>
                        <h2 className={`${className}-name`}>
                            {display(profile.name)}
                        </h2>
                        <span
                            className={
                                isOnline
                                    ? `${className}-status ${className}-status-online`
                                    : `${className}-status ${className}-status-offline`
                            }
                        />
                    </div>

                    <span className={`${className}-subtitle`}>
                        {profile.age != null && `${profile.age} years`}
                        {profile.age != null && profile.city && " · "}
                        {profile.city}
                    </span>
                    {renderStatusBadge()}
                </div>
            </div>
            <div className={`${className}-info`}>
                <div className={`${className}-info-item`}>
                    <span className={`${className}-info-label`}>GENDER</span>
                    <span className={`${className}-info-value`}>
                        {display(profile.gender)}
                    </span>
                </div>
                <div className={`${className}-info-item`}>
                    <span className={`${className}-info-label`}>LOCATION</span>
                    <span className={`${className}-info-value`}>
                        {display(profile.city)}
                    </span>
                </div>
                <div className={`${className}-info-item`}>
                    <span className={`${className}-info-label`}>AGE</span>
                    <span className={`${className}-info-value`}>
                        {display(profile.age)}
                    </span>
                </div>
                <div className={`${className}-info-item`}>
                    <span className={`${className}-info-label`}>
                        LAST ACTIVE
                    </span>
                    <span className={`${className}-info-value`}>-</span>
                </div>
            </div>
            <div className={`${className}-about`}>
                <span className={`${className}-title`}>📝 About me</span>
                <div className={`${className}-about-text`}>
                    {display(profile.aboutMe)}
                </div>
            </div>
            {interests && interests.length > 0 && (
                <div className={`${className}-interests`}>
                    <span className={`${className}-title`}>🏷️ Interests</span>
                    <div className={`${className}-interests-grid`}>
                        {interests.slice(0, 5).map((interest) => (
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
        </div>
    );
}

export default ProfileCard;
