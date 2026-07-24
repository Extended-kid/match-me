import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import { socket } from "../../socket";
import ChatPreviewCard from "./ChatPreviewCard";
import type { Chat, ChatData, Message } from "../../types";

type Chats = {
    chats: ChatData[];
};

type ChatsListProps = {
    currentUserId: number;
    openChatId: number | null;
    onChatSelect: (chatId: number) => void;
    onUserSelect: (userId: number) => void;
};

function ChatsList({
    currentUserId,
    openChatId,
    onChatSelect,
    onUserSelect,
}: ChatsListProps) {
    const [chats, setChats] = useState<Chats>({
        chats: [],
    });

    const classname: string = "chats-list";

    async function handleMarkAsReaded(chatId: number | null) {
        if (!chatId) {
            return;
        }
        try {
            const response = await fetch(`${API_URL}/chats/${chatId}/read`, {
                method: "PATCH",
                credentials: "include",
            });

            if (!response.ok) {
                return;
            }

            setChats((previous) => ({
                chats: previous.chats.map((chat) =>
                    chat.chatId === chatId ? { ...chat, unreadCount: 0 } : chat,
                ),
            }));
        } catch (error) {
            console.error("Failed to mark messages as read:", error);
        }
    }

    async function handleChatSelect(chatId: number) {
        onChatSelect(chatId);
    }

    async function loadChatData(chatId: number) {
        try {
            const response = await fetch(`${API_URL}/chats/chat/${chatId}`, {
                credentials: "include",
            });

            if (!response.ok) {
                return;
            }

            const data = await response.json();

            return data;
        } catch (error) {
            console.error("Failed to load chat data:", error);
        }
    }

    async function loadLastMessageData(chatId: number) {
        try {
            const url = `${API_URL}/chats/chat/${chatId}`;
            console.log("currentUserId:", currentUserId);
            console.log("Loading chat data from:", url);

            const params = new URLSearchParams({ limit: "1" });
            const response = await fetch(
                `${API_URL}/chats/${chatId}/messages?${params}`,
                {
                    credentials: "include",
                },
            );

            console.log("Message data response status:", response.status);

            if (!response.ok) {
                return;
            }

            const data = await response.json();

            console.log("Message data response:", data);

            return data.messages[0];
        } catch (error) {
            console.error("Failed to load chat data:", error);
        }
    }

    async function loadChats(currentUserId: number) {
        try {
            const response = await fetch(`${API_URL}/chats`, {
                credentials: "include",
            });

            const data = await response.json();

            if (!response.ok) {
                return;
            }

            // If user have no chats
            if (data.chats.length === 0) {
                setChats({ chats: [] });
                onChatSelect(0);
                return;
            }

            const loadedChatsRaw = await Promise.all(
                data.chats.map(async (chat: Chat) => {
                    const chatData = await loadChatData(chat.id);

                    if (!chatData) {
                        console.log(
                            `Missing chat data for chat ID: ${chat.id}`,
                        );
                        return null;
                    }

                    const lastMessageData = await loadLastMessageData(chat.id);

                    const receiverUserId =
                        chatData?.user_one_id === currentUserId
                            ? chatData.user_two_id
                            : chatData.user_one_id;

                    return {
                        chatId: chat.id,
                        receiverUserId,
                        lastMessage: lastMessageData?.text ?? null,
                        lastMessageTime: lastMessageData?.created_at ?? null,
                        unreadCount: chatData.unreadCount,
                    };
                }),
            );

            const loadedChats = loadedChatsRaw.filter(
                (chat): chat is ChatData => chat !== null,
            );

            if (loadedChats.length === 0) {
                onChatSelect(0);
            }

            setChats({ chats: loadedChats });

            if (openChatId === null && loadedChats.length > 0) {
                onChatSelect(loadedChats[0].chatId);
            }
        } catch (error) {
            console.error("Failed to load chats:", error);
        }
    }

    useEffect(() => {
        loadChats(currentUserId);
    }, [currentUserId]);

    useEffect(() => {
        handleMarkAsReaded(openChatId);
    }, [openChatId]);

    useEffect(() => {
        function handleChatPreviewUpdate(message: Message) {
            setChats((previous) => {
                const updatedChat = previous.chats.find(
                    (chat) => chat.chatId === message.chat_id,
                );

                if (!updatedChat) {
                    return previous;
                }

                const otherChats = previous.chats.filter(
                    (chat) => chat.chatId !== message.chat_id,
                );

                const shouldIncreaseUnread =
                    message.sender_id !== currentUserId &&
                    message.chat_id !== openChatId;

                return {
                    chats: [
                        {
                            ...updatedChat,
                            lastMessage: message.text,
                            lastMessageTime: message.created_at,
                            unreadCount: shouldIncreaseUnread
                                ? updatedChat.unreadCount + 1
                                : updatedChat.unreadCount,
                        },
                        ...otherChats,
                    ],
                };
            });
        }

        socket.on("chat_preview_updated", handleChatPreviewUpdate);

        return () => {
            socket.off("chat_preview_updated", handleChatPreviewUpdate);
        };
    }, [currentUserId, openChatId]);

    useEffect(() => {
        function handleChatDeleted(payload: {
            chatId: number;
            removedBy: number;
        }) {
            const deletedChatId = payload.chatId;

            setChats((previousChat) => ({
                chats: previousChat.chats.filter(
                    (chat) => chat.chatId !== deletedChatId,
                ),
            }));
        }

        socket.on("chat_deleted", handleChatDeleted);

        return () => {
            socket.off("chat_deleted", handleChatDeleted);
        };
    });

    // open the next available chat when connection is removed
    useEffect(() => {
        if (chats.chats.length === 0) {
            if (openChatId !== null) {
                onChatSelect(0);
            }
            return;
        }

        const hasSelectedChat = chats.chats.some(
            (chat) => chat.chatId === openChatId,
        );

        if (!hasSelectedChat) {
            onChatSelect(chats.chats[0].chatId);
        }
    }, [chats.chats, openChatId, onChatSelect]);

    return (
        <section className={classname}>
            <div className={`${classname}-content`}>
                {chats.chats.length === 0 ? (
                    <p className={`${classname}-empty`}>
                        You have no chats yet
                    </p>
                ) : (
                    chats.chats.map((chat) => (
                        <ChatPreviewCard
                            key={chat.chatId}
                            chatData={chat}
                            onOpen={handleChatSelect}
                            isActive={chat.chatId === openChatId}
                            onUserSelect={() =>
                                onUserSelect(chat.receiverUserId)
                            }
                        />
                    ))
                )}
            </div>
        </section>
    );
}

export default ChatsList;
