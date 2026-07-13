// ChatsPage.tsx placeholder component
import ChatsList from "../components/chats-components/ChatsList";
import { ChatUserData, Message, User } from "../types";
import OpenedChat from "../components/chats-components/OpenedChat";
import { useEffect, useState } from "react";
import { API_URL } from "../api";

type ChatsPageProps = {
    openChatId?: number | null;
};

function ChatsPage({ openChatId }: ChatsPageProps) {
    const [chatUsers, setChatUsers] = useState<{
        currentUser: ChatUserData;
        receiverUser: ChatUserData;
    } | null>(null);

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
        <section>
            <h2>Chats</h2>
            {openChatId && chatUsers && (
                <OpenedChat
                    chatId={openChatId}
                    currentUser={chatUsers.currentUser}
                    receiverUser={chatUsers.receiverUser}
                />
            )}
        </section>
    );
}

export default ChatsPage;
