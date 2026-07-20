import ChatWindow from "../../components/ChatWindow/ChatWindow";
import Sidebar from "../../components/Sidebar/Sidebar";
import { SocketProvider } from "../../contexts/SocketContext";
import { useConversationStore } from "../../stores/conversationStore";

const Chat: React.FC = () => {
    const { selectedConversation } = useConversationStore();

    return (
        <SocketProvider>
            <div className="h-screen flex bg-surface-secondary overflow-hidden">
                <div
                    className={`w-full sm:w-[380px] lg:w-[420px] shrink-0 h-full ${
                        selectedConversation ? 'hidden sm:block' : 'block'
                    }`}
                >
                    <Sidebar />
                </div>
                <div
                    className={`flex-1 h-full min-w-0 ${
                        selectedConversation ? 'flex' : 'hidden sm:flex'
                    }`}
                >
                    <ChatWindow />
                </div>
            </div>
        </SocketProvider>
    );
};

export default Chat;
