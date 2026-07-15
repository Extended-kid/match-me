// ChatsPage.tsx placeholder component
import ChatsList from "../components/chats-components/ChatsList";
import { ChatUserData, Message, User } from "../types";
import OpenedChat from "../components/chats-components/OpenedChat";
import { useEffect, useState } from "react";
import { API_URL } from "../api";

type ChatsPageProps = {
    currentUser: User;
    openChatId: number | null;
    onOpenChat: (chatId: number) => void;
};

function ChatsPage({ currentUser, openChatId, onOpenChat }: ChatsPageProps) {
    const [chatUsers, setChatUsers] = useState<{
        currentUser: ChatUserData;
        receiverUser: ChatUserData;
    } | null>(null);

    const className = "chats-page";

    useEffect(() => {
        if (!openChatId) return;

        async function loadChat() {
            const res = await fetch(`${API_URL}/chats/${openChatId}/users`, {
                credentials: "include",
            });
            const data = await res.json();
            setChatUsers(data);
        }
        loadChat();
    }, [openChatId]);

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
                {openChatId && chatUsers ? (
                    <OpenedChat
                        chatId={openChatId}
                        currentUser={chatUsers.currentUser}
                        receiverUser={chatUsers.receiverUser}
                    />
                ) : (
                    <div className={`${className}-empty`}>
                        <p>No chat selected</p>
                    </div>
                )}
            </div>
        </section>
    );
}

export default ChatsPage;
