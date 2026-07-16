import ChatsList from "../components/chats-components/ChatsList";
import { ChatUserData, User } from "../types";
import OpenedChat from "../components/chats-components/OpenedChat";
import { useEffect, useState } from "react";
import { API_URL } from "../api";

type ChatsPageProps = {
    currentUser: User;
    openChatId: number | null;
    onOpenChat: (chatId: number) => void;
};

type ChatUsersState = {
    chatId: number;
    currentUser: ChatUserData;
    receiverUser: ChatUserData;
};

function ChatsPage({ currentUser, openChatId, onOpenChat }: ChatsPageProps) {
    const [chatUsers, setChatUsers] = useState<ChatUsersState | null>(null);

    const className = "chats-page";

    useEffect(() => {
        if (!openChatId) {
            setChatUsers(null);
            return;
        }

        let isCancelled = false;
        const requestedChatId = openChatId;

        setChatUsers(null);

        async function loadChatUsers() {
            try {
                const res = await fetch(
                    `${API_URL}/chats/${requestedChatId}/users`,
                    { credentials: "include" },
                );

                if (!res.ok) {
                    return;
                }

                const data = await res.json();

                if (isCancelled) {
                    return;
                }

                setChatUsers({
                    chatId: requestedChatId,
                    currentUser: data.currentUser,
                    receiverUser: data.receiverUser,
                });
            } catch (error) {
                if (!isCancelled) {
                    console.error("Failed to load chat users:", error);
                }
            }
        }

        loadChatUsers();

        return () => {
            isCancelled = true;
        };
    }, [openChatId]);

    const hasSyncedUsers =
        openChatId !== null &&
        chatUsers !== null &&
        chatUsers.chatId === openChatId;

    return (
        <section className={className}>
            <div className={`${className}-sidebar`}>
                <span className={`${className}-sidebar-label`}>Your chats</span>
                <ChatsList
                    currentUserId={currentUser.id}
                    openChatId={openChatId}
                    onChatSelect={onOpenChat}
                />
            </div>

            <div className={`${className}-main`}>
                {hasSyncedUsers ? (
                    <OpenedChat
                        key={openChatId}
                        chatId={openChatId}
                        currentUser={chatUsers.currentUser}
                        receiverUser={chatUsers.receiverUser}
                    />
                ) : (
                    <div className={`${className}-empty`}>
                        <p>
                            {openChatId
                                ? "Loading chat..."
                                : "No chat selected"}
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}

export default ChatsPage;
