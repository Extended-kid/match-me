// ChatsPage.tsx placeholder component
import ChatsList from "../components/chats-components/ChatsList";
import { ChatUserData, Message } from "../types";
import OpenedChat from "../components/chats-components/OpenedChat";

const user5: ChatUserData = {
    userId: 2,
    userName: "Ilja",
    userPictureUrl: null,
};

const user4: ChatUserData = {
    userId: 1,
    userName: "Rasmus",
    userPictureUrl: null,
};

function ChatsPage() {
    return (
        <section>
            <h2>Chats</h2>
            <OpenedChat chatId={1} currentUser={user5} receiverUser={user4} />
        </section>
    );
}

export default ChatsPage;
