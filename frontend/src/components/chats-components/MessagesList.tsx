import { useEffect, useRef, useState } from "react";
import { API_URL } from "../../api";

import ChatMessage from "./ChatMessage";
import { ChatUserData } from "../../types";
import { Message } from "../../types";

type MessageData = {
    id: number;
    senderName: string;
    senderPictureUrl: string | null;
    sendingTime: string;
    messageText: string;
    showSenderInfo: boolean;
};

type MessagesListProps = {
    chatId: number;
    currentUser: ChatUserData;
    receiverUser: ChatUserData;
};

function MessagesList({
    chatId,
    currentUser,
    receiverUser,
}: MessagesListProps) {
    const [loadedMessages, setLoadedMessages] = useState<MessageData[]>([]);
    const [offsetPosition, setOffsetPosition] = useState<number>(0);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [hasMore, setHasMore] = useState<boolean>(false);

    const numberOfMessagesToLoad: number = 20;
    const thresholdForStartingLoading = 100;
    const className = "messages-list";

    const messagesBodyRef = useRef<HTMLDivElement | null>(null);

    async function handleScroll() {
        if (!messagesBodyRef.current) return;

        const scrollTop = messagesBodyRef.current.scrollTop;
        //const scrollHeight = messagesBodyRef.current.scrollHeight;
        //const clientHeight = messagesBodyRef.current.clientHeight;

        if (isLoading) return;
        if (!hasMore) return;
        if (scrollTop >= thresholdForStartingLoading) return;

        await loadNextMessagesToLoadedMessages(offsetPosition);
        return;
    }

    // todo [KAN-18]: Prepare messages for display by hiding sender info for grouped messages
    function prepareMessagesForDisplay(mesages: MessageData[]) {
        return mesages;
    }

    async function loadNextMessagesToLoadedMessages(offset: number) {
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

            // Checking if there more messages
            setHasMore(data.messages.length > numberOfMessagesToLoad);

            const messagesToShow = data.messages
                .slice(0, numberOfMessagesToLoad)
                .reverse();

            setOffsetPosition(offset + numberOfMessagesToLoad);

            const newMessages = messagesToShow.map((message: Message) => {
                const senderName =
                    message.sender_id === currentUser.userId
                        ? currentUser.userName
                        : receiverUser.userName;

                const senderPictureUrl =
                    message.sender_id === currentUser.userId
                        ? currentUser.userPictureUrl
                        : receiverUser.userPictureUrl;
                const messageData: MessageData = {
                    id: message.id,
                    senderName,
                    senderPictureUrl,
                    sendingTime: message.created_at,
                    messageText: message.text,
                    showSenderInfo: true,
                };

                return messageData;
            });

            const combinedMessages = [...newMessages, ...loadedMessages];

            const displayMessages = prepareMessagesForDisplay(combinedMessages);

            setLoadedMessages(displayMessages);
        } catch (error) {
            console.error("Failed to load messages:", error);
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        loadNextMessagesToLoadedMessages(0);
    }, [chatId]);
    return (
        <section className={`${className}`}>
            <div
                className={`${className}-body`}
                onScroll={handleScroll}
                ref={messagesBodyRef}
            >
                {loadedMessages.map((message: MessageData) => (
                    <ChatMessage
                        key={message.id}
                        senderName={message.senderName}
                        senderPictureUrl={message.senderPictureUrl}
                        sendingTime={message.sendingTime}
                        messageText={message.messageText}
                        showSenderInfo={message.showSenderInfo}
                    />
                ))}
            </div>
        </section>
    );
}

export default MessagesList;
