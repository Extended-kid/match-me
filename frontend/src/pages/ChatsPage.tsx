// ChatsPage.tsx placeholder component
import ChatsList from "../components/chats-components/chatsList";
function ChatsPage() {
    return (
        <section>
            <h2>Chats</h2>
            <ChatsList currentUserId={5}/>
        </section>
    );
}

export default ChatsPage;
