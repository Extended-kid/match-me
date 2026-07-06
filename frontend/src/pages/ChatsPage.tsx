// ChatsPage.tsx placeholder component
import ChatsList from "../components/chats-components/ChatsList";
import MessagesList from "../components/chats-components/MessagesList";
import { ChatUserData, Message } from "../types";
import ChatInput from "../components/chats-components/ChatInput";
import OpenChat from "../components/chats-components/OpenChat";

const user5: ChatUserData = {
    userId: 5,
    userName: "Ilja",
    userPictureUrl: null,
};

const user4: ChatUserData = {
    userId: 4,
    userName: "Rasmus",
    userPictureUrl: null,
};

function doNothing(message: Message) {
    console.log(message);
}

function ChatsPage() {
    return (
        <section>
            <h2>Chats</h2>
            <OpenChat chatId={1} currentUser={user5} receiverUser={user4} />
        </section>
    );
}

export default ChatsPage;
