import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import { socket } from "../../socket";

import MessagesList from "./MessagesList";
import type { MessageData } from "./MessagesList";
import ChatInput from "./ChatInput";

import { ChatUserData, Message } from "../../types";

type OpenChatProps = {
    chatId: number;
    currentUser: ChatUserData;
    receiverUser: ChatUserData;
    onSelectUser: (userId: number) => void;
};

type TypingEvent = {
    chatId: number;
    senderId: number;
    senderName?: string;
};

function OpenChat({
    chatId,
    currentUser,
    receiverUser,
    onSelectUser,
}: OpenChatProps) {
    const [loadedMessages, setLoadedMessages] = useState<MessageData[]>([]);
    const [offsetPosition, setOffsetPosition] = useState<number>(0);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [hasMore, setHasMore] = useState<boolean>(true);
    const [scrollToBottomTrigger, setScrollToBottomTrigger] = useState(0);
    const [typingUsers, setTypingUsers] = useState<Record<number, string>>({});

    const numberOfMessagesToLoad = 20;

    function convertMessageToMessageData(message: Message): MessageData {
        const senderName =
            message.sender_id === currentUser.userId
                ? currentUser.userName
                : receiverUser.userName;

        const senderPictureUrl =
            message.sender_id === currentUser.userId
                ? currentUser.userPictureUrl
                : receiverUser.userPictureUrl;

        return {
            id: message.id,
            senderId: message.sender_id,
            senderName,
            senderPictureUrl,
            sendingTime: message.created_at,
            messageText: message.text,
            showSenderInfo: true,
        };
    }

    // todo [KAN-18]: hide sender info for grouped messages
    function prepareMessagesForDisplay(messages: MessageData[]) {
        return messages;
    }

    async function loadMessages(offset: number, mode: "replace" | "prepend") {
        if (isLoading) return;

        try {
            setIsLoading(true);

            const response = await fetch(
                `${API_URL}/chats/${chatId}/messages?limit=${numberOfMessagesToLoad + 1}&offset=${offset}`,
                { credentials: "include" },
            );

            if (!response.ok) {
                return;
            }

            const data = await response.json();

            setHasMore(data.messages.length > numberOfMessagesToLoad);

            const messagesToShow = data.messages
                .slice(0, numberOfMessagesToLoad)
                .reverse();

            const newMessages = messagesToShow.map((message: Message) =>
                convertMessageToMessageData(message),
            );

            setLoadedMessages((prevMessages) => {
                const combinedMessages =
                    mode === "replace"
                        ? newMessages
                        : [...newMessages, ...prevMessages];

                return prepareMessagesForDisplay(combinedMessages);
            });

            setOffsetPosition(offset + numberOfMessagesToLoad);
        } catch (error) {
            console.error("Failed to load messages:", error);
        } finally {
            setIsLoading(false);
        }
    }

    function handleLoadOlderMessages() {
        if (isLoading) return;
        if (!hasMore) return;

        loadMessages(offsetPosition, "prepend");
    }

    function handleNewMessage(message: Message) {
        const newMessageData = convertMessageToMessageData(message);

        setLoadedMessages((prevMessages) => {
            const alreadyExists = prevMessages.some(
                (oldMessage) => oldMessage.id === newMessageData.id,
            );

            if (alreadyExists) {
                return prevMessages;
            }

            return prepareMessagesForDisplay([...prevMessages, newMessageData]);
        });

        setScrollToBottomTrigger((prev) => prev + 1);
    }
    useEffect(() => {
        socket.emit("join_chat", chatId);

        function handleSocketMessage(message: Message) {
            handleNewMessage(message);
        }

        function handleTypingStart(payload: TypingEvent) {
            if (payload.chatId !== chatId) return;
            if (payload.senderId === currentUser.userId) return;
            setTypingUsers((previousUser) => ({
                ...previousUser,
                [payload.senderId]: payload.senderName || "Someone",
            }));
        }

        function handleTypingStop(payload: TypingEvent) {
            if (payload.chatId !== chatId) return;
            setTypingUsers((previousUser) => {
                const next = { ...previousUser };
                delete next[payload.senderId];
                return next;
            });
        }

        socket.on("typing_start", handleTypingStart);
        socket.on("typing_stop", handleTypingStop);
        socket.on("new_message", handleSocketMessage);

        return () => {
            socket.emit("leave_chat", chatId);
            socket.off("new_message", handleSocketMessage);
            socket.off("typing_start", handleTypingStart);
            socket.off("typing_stop", handleTypingStop);
        };
    }, [chatId]);

    useEffect(() => {
        socket.emit("join_chat", chatId);
        setLoadedMessages([]);
        setOffsetPosition(0);
        setHasMore(true);

        loadMessages(0, "replace");
    }, [chatId]);

    return (
        <section className="open-chat">
            <MessagesList
                messages={loadedMessages}
                onLoadOlderMessages={handleLoadOlderMessages}
                scrollToBottomTrigger={scrollToBottomTrigger}
                onSelectUser={onSelectUser}
            />

            {Object.keys(typingUsers).length > 0 && (
                <div className="open-chat-typing-indicator">
                    {Object.values(typingUsers).join(", ")} typing...
                </div>
            )}

            <ChatInput
                chatId={chatId}
                onSendMessage={handleNewMessage}
                onTypingStart={() =>
                    socket.emit("typing_start", {
                        chatId,
                        senderId: currentUser.userId,
                        senderName: currentUser.userName,
                    })
                }
                onTypingStop={() =>
                    socket.emit("typing_stop", {
                        chatId,
                        senderId: currentUser.userId,
                    })
                }
            />
        </section>
    );
}

export default OpenChat;
