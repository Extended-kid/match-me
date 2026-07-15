import { useEffect, useState } from "react";
import { API_URL } from "../../api";

type ProfilePictureData = {
    userName: string;
    userPictureUrl: string | null;
};

type ChatPreviewCardProps = {
    chatId: number;
    receiverUserId: number;
    lastMessage: string | null;
    lastMessageTime: string | null;
    onOpen: (chatId: number) => void;
};

function ChatPreviewCard({
    chatId,
    receiverUserId,
    lastMessage,
    lastMessageTime,
    onOpen,
}: ChatPreviewCardProps) {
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
        <section className={className}>
            <button
                className={`${className}-button`}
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
                    <p className={`${className}-message`}>{lastMessage}</p>
                    <span className={`${className}-time`}>
                        {lastMessageTime}
                    </span>
                </div>
            </button>
        </section>
    );
}

export default ChatPreviewCard;
