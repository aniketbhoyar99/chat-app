import { useConversationStore } from "../../stores/conversationStore";
import ChatHeader from "./ChatHeader";
import ChatPlaceholder from "./ChatPlaceholder";
import MessageInput from "./MessageInput";
import MessageList from "./MessageList";

const ChatWindow: React.FC = () => {
    const { selectedConversation } = useConversationStore();

    return (
        <div className="h-full w-full bg-surface-primary flex flex-col overflow-hidden">
            {selectedConversation ? (
                <>
                    <ChatHeader />
                    <MessageList />
                    <MessageInput />
                </>
            ) : (
                <ChatPlaceholder />
            )}
        </div>
    );
};

export default ChatWindow;
