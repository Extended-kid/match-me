import { useEffect, useRef } from "react";
import ChatMessage from "./ChatMessage";

export type MessageData = {
    id: number;
    senderName: string;
    senderPictureUrl: string | null;
    sendingTime: string;
    messageText: string;
    showSenderInfo: boolean;
};

type MessagesListProps = {
    messages: MessageData[];
    onLoadOlderMessages: () => void;
    scrollToBottomTrigger: number;
};

function MessagesList({
    messages,
    onLoadOlderMessages,
    scrollToBottomTrigger,
}: MessagesListProps) {
    const className = "messages-list";
    const messagesBodyRef = useRef<HTMLDivElement | null>(null);

    const thresholdForStartingLoading = 100;

    function handleScroll() {
        if (!messagesBodyRef.current) return;

        const scrollTop = messagesBodyRef.current.scrollTop;

        if (scrollTop > thresholdForStartingLoading) return;

        onLoadOlderMessages();
    }

    function scrollToBottom() {
        if (!messagesBodyRef.current) return;
        messagesBodyRef.current.scrollTop =
            messagesBodyRef.current.scrollHeight;
    }

    useEffect(() => {
        scrollToBottom();
    }, [scrollToBottomTrigger]);

    useEffect(() => {
        scrollToBottom();
    }, [messages.length]);

    return (
        <section className={className}>
            <div
                className={`${className}-body`}
                onScroll={handleScroll}
                ref={messagesBodyRef}
            >
                {messages.map((message) => (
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
