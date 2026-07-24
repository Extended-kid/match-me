import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import { timeToHHMMOptionalDDMM } from "../../utils/timeFormatter";
import { ChatData } from "../../types";
import { socket } from "../../socket";

type ProfilePictureData = {
    userName: string;
    userPictureUrl: string | null;
};

type ChatPreviewCardProps = {
    chatData: ChatData;
    onOpen: (chatId: number) => void;
    isActive: boolean;
    onUserSelect: () => void;
};

function ChatPreviewCard({
    chatData,
    onOpen,
    isActive,
    onUserSelect,
}: ChatPreviewCardProps) {
    const {
        chatId,
        receiverUserId,
        lastMessage,
        lastMessageTime,
        unreadCount,
    } = chatData;

    const [isOnline, setIsOnline] = useState(false);

    const [profilePictureData, setProfilePictureData] =
        useState<ProfilePictureData>({
            userName: "?",
            userPictureUrl: null,
        });

    const className: string = "chat-preview-card";

    function handleClick() {
        if (isActive) {
            onUserSelect();
            return;
        }

        onOpen(chatId);
    }

    async function loadProfilePictureData(userId: number) {
        try {
            const response = await fetch(`${API_URL}/users/${userId}`, {
                credentials: "include",
            });

            if (!response.ok) {
                return;
            }

            const data = await response.json();

            setProfilePictureData({
                userName: data.user.displayName || "?",
                userPictureUrl: data.user.profilePictureUrl || null,
            });
        } catch (error) {
            console.error("Failed to load profile picture data:", error);
        }
    }
    useEffect(() => {
        loadProfilePictureData(receiverUserId);
    }, [receiverUserId]);

    useEffect(() => {
        function handlePresenceUpdate(data: {
            userId: number;
            isOnline: boolean;
        }) {
            if (data.userId === receiverUserId) {
                setIsOnline(data.isOnline);
            }
        }

        socket.on("presence_update", handlePresenceUpdate);
        socket.emit("subscribe_presence", receiverUserId);

        return () => {
            socket.emit("unsubscribe_presence", receiverUserId);
            socket.off("presence_update", handlePresenceUpdate);
        };
    }, [receiverUserId]);

    return (
        <section
            className={`${className}${
                unreadCount > 0 ? ` ${className}-unread` : ""
            }`}
        >
            <button
                className={`${className}-button${
                    isActive ? ` ${className}-button-active` : ""
                }`}
                onClick={handleClick}
                type="button"
            >
                <div className={`${className}-content`}>
                    {profilePictureData.userPictureUrl ? (
                        <img
                            className="chat-message-avatar"
                            src={profilePictureData.userPictureUrl}
                            alt={`${profilePictureData.userName} profile`}
                        />
                    ) : (
                        <div className="chat-message-avatar chat-message-avatar-placeholder">
                            {profilePictureData.userName
                                .toString()
                                .charAt(0)
                                .toUpperCase() || "?"}
                        </div>
                    )}
                    <div className={`${className}-user-name-wrapper`}>
                        <h2 className={`${className}-user-name`}>
                            {profilePictureData.userName}
                        </h2>
                        <span
                            className={
                                isOnline
                                    ? `${className}-status ${className}-status-online`
                                    : `${className}-status ${className}-status-offline`
                            }
                        />
                    </div>

                    <p className={`${className}-message`}>{lastMessage}</p>

                    <div className={`${className}-message-meta`}>
                        <span className={`${className}-time`}>
                            {lastMessageTime
                                ? timeToHHMMOptionalDDMM(lastMessageTime)
                                : ""}
                        </span>

                        {unreadCount > 0 && (
                            <span
                                className={`${className}-unread-count ${
                                    unreadCount === 0
                                        ? `${className}-unread-count-hidden`
                                        : ""
                                }`}
                                aria-label={`${unreadCount} unread messages`}
                            >
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </div>
                </div>
            </button>
        </section>
    );
}

export default ChatPreviewCard;
