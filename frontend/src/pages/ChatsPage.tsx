// ChatsPage.tsx placeholder component
import ChatsList from "../components/chats-components/ChatsList";
import { ChatUserData, Message, User } from "../types";
import OpenedChat from "../components/chats-components/OpenedChat";
import { useEffect, useState } from "react";
import { API_URL } from "../api";

type ChatsPageProps = {
    openChatId?: number | null;
    currentUser: User; // from App
};

function ChatsPage({ openChatId, currentUser }: ChatsPageProps) {
    const [chatUsers, setChatUsers] = useState<{ currentUser: ChatUserData; receiverUser: ChatUserData } | null>(null);

    useEffect(() => {
        if (!openChatId) return;

        async function loadChat() {
            // 1. Get chat to find both user IDs
            const chatRes = await fetch(`${API_URL}/chats/chat/${openChatId}`, { credentials: "include" });
            const chat = await chatRes.json(); // { user_one_id, user_two_id }

            // 2. Figure out receiver ID
            const receiverId = chat.user_one_id === currentUser.id ? chat.user_two_id : chat.user_one_id;

            // 3. Fetch receiver's profile
            const [myProfileRes, receiverProfileRes] = await Promise.all([
        fetch(`${API_URL}/users/${currentUser.id}/profile`, { credentials: "include" }),
        fetch(`${API_URL}/users/${receiverId}/profile`, { credentials: "include" }),
    ]);

            const myProfileData = await myProfileRes.json();
    const receiverProfileData = await receiverProfileRes.json();

            setChatUsers({
                currentUser: { userId: currentUser.id, userName: myProfileData.profile?.displayName ?? currentUser.email, userPictureUrl: null },
        receiverUser: { userId: receiverId, userName: receiverProfileData.profile?.displayName ?? "Unknown", userPictureUrl: null },
            });
        }

        loadChat();
    }, [openChatId]);

    return (
        <section>
            <h2>Chats</h2>
            {openChatId && chatUsers && (
                <OpenedChat chatId={openChatId} currentUser={chatUsers.currentUser} receiverUser={chatUsers.receiverUser} />
            )}
        </section>
    );
}

export default ChatsPage;
