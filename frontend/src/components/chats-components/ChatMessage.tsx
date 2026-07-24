import { useState } from "react";
import { timeToHHMMOptionalDDMM } from "../../utils/timeFormatter";

type ChatMessageProps = {
    senderId: number;
    senderName: string;
    senderPictureUrl: string | null;
    sendingTime: string;
    messageText: string;
    showSenderInfo?: boolean;
    onSelectUser: (userId: number) => void;
};

function ChatMessage({
    senderId,
    senderName,
    senderPictureUrl,
    sendingTime,
    messageText,
    showSenderInfo = true,
    onSelectUser,
}: ChatMessageProps) {
    const className = "chat-message";

    function editSendingTime(sendingTimeToEdit: string) {
        return sendingTimeToEdit; // todo [KAN-15]: format time to hh:mm
    }

    // Format message time before rendering.
    // Later this should convert backend timestamp to day,? HH:mm.
    const editedSendingTime = editSendingTime(sendingTime);

    return (
        <section className={className}>
            <div className={`${className}-content`}>
                {/* First message in a group: show avatar, sender name and time. */}
                {showSenderInfo ? (
                    <>
                        {senderPictureUrl ? (
                            <img
                                className={`${className}-avatar`}
                                src={senderPictureUrl}
                                alt={`${senderName} profile`}
                                onClick={() => onSelectUser(senderId)}
                            />
                        ) : (
                            <div
                                className={`${className}-avatar ${className}-avatar-placeholder`}
                                onClick={() => onSelectUser(senderId)}
                            >
                                {senderName
                                    .toString()
                                    .charAt(0)
                                    .toUpperCase() || "?"}
                            </div>
                        )}

                        <div className={`${className}-body`}>
                            <div className={`${className}-meta`}>
                                <strong className={`${className}-name`}>
                                    {senderName}
                                </strong>

                                <span className={`${className}-time`}>
                                    {timeToHHMMOptionalDDMM(editedSendingTime)}
                                </span>
                            </div>
                            <p className={`${className}-text`}>{messageText}</p>
                        </div>
                    </>
                ) : (
                    <>
                        {/* Grouped message: keep avatar space for alignment, but hide repeated sender info. */}
                        <div
                            className={`profile-avatar-placeholder-space ${className}-avatar`}
                        ></div>

                        <div className={`${className}-body`}>
                            <p
                                className={`${className}-text ${className}-text-without-info`}
                            >
                                {messageText}
                            </p>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}

export default ChatMessage;
