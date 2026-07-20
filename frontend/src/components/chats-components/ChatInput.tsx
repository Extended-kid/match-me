import { SyntheticEvent, useState, useRef } from "react";
import { API_URL } from "../../api";
import { Message } from "../../types";

type ChatInputProps = {
    chatId: number;
    onSendMessage: (message: Message) => void;
    onTypingStart: () => void;
    onTypingStop: () => void;
};

function ChatInput({
    chatId,
    onSendMessage,
    onTypingStart,
    onTypingStop,
}: ChatInputProps) {
    const [messageText, setMessageText] = useState<string>("");
    const typingTimeoutRef = useRef<number | null>(null);
    const [isTyping, setIsTyping] = useState(false);

    const className = "chat-input";

    function handleChange(nextValue: string) {
        setMessageText(nextValue);

        const hasText = nextValue.trim().length > 0;

        if (hasText && !isTyping) {
            setIsTyping(true);
            onTypingStart();
        }

        if (typingTimeoutRef.current) {
            window.clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = window.setTimeout(() => {
            if (isTyping) {
                setIsTyping(false);
                onTypingStop();
            }
        }, 3000);

        if (!hasText && isTyping) {
            setIsTyping(false);
            onTypingStop();
        }
    }

    async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!messageText.trim()) return;

        try {
            const response = await fetch(
                `${API_URL}/chats/${chatId}/messages`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        messageText: messageText,
                    }),
                },
            );

            if (!response.ok) return;

            const data = await response.json();

            onSendMessage(data.chatMessage);
            setMessageText("");
        } catch (error) {
            console.error("Sending message failed:", error);
        }
    }

    return (
        <section className={`${className}`}>
            <form onSubmit={handleSubmit}>
                <input
                    className={`${className}-input`}
                    value={messageText}
                    onChange={(event) => handleChange(event.target.value)}
                    placeholder="Your message"
                />
                <button type="submit">Send</button>
            </form>
        </section>
    );
}
export default ChatInput;
