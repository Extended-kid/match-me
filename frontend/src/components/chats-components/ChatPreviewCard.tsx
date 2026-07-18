import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import { timeToHHMMOptionalDDMM } from "../../utils/timeFormatter";
import { ChatData } from "../../types";

type ProfilePictureData = {
    userName: string;
    userPictureUrl: string | null;
};

type ChatPreviewCardProps = {
    chatData: ChatData;
    onOpen: (chatId: number) => void;
    isActive: boolean;
};

function ChatPreviewCard({ chatData, onOpen, isActive }: ChatPreviewCardProps) {
    const {
        chatId,
        receiverUserId,
        lastMessage,
        lastMessageTime,
        unreadCount,
    } = chatData;

    const [profilePictureData, setProfilePictureData] =
        useState<ProfilePictureData>({
            userName: "?",
            userPictureUrl: null,
        });

    const className: string = "chat-preview-card";

    async function loadProfilePictureData(userId: number) {
        try {
            const response = await fetch(`${API_URL}/users/${userId}/profile`, {
                credentials: "include",
            });

            if (!response.ok) {
                return;
            }

            const data = await response.json();

            setProfilePictureData({
                userName: data.profile.displayName || "?",
                userPictureUrl: data.profile.profilePictureUrl || null,
            });
        } catch (error) {
            console.error("Failed to load profile picture data:", error);
        }
    }
    useEffect(() => {
        loadProfilePictureData(receiverUserId);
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
                onClick={() => onOpen(chatId)}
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
                    <h2 className={`${className}-user-name`}>
                        {profilePictureData.userName}
                    </h2>

                    <p className={`${className}-message`}>{lastMessage}</p>

                    <div className={`${className}-message-meta`}>
                        <span className={`${className}-time`}>
                            {timeToHHMMOptionalDDMM(lastMessageTime)}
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
