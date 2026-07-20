import { useConversationStore } from "../../stores/conversationStore";
import Avatar from "../ui/Avatar";

const TypingIndicator: React.FC = () => {
    const { selectedConversation } = useConversationStore();
    const friend = selectedConversation?.friend;

    return (
        <div className="flex items-end gap-2 mb-3 animate-fade-in">
            <Avatar
                src={friend?.profilePicture}
                alt={friend?.username ?? 'User'}
                size="sm"
            />
            <div className="bg-surface-elevated border border-border-primary px-4 py-3 rounded-2xl rounded-bl-md shadow-sm flex items-center gap-1">
                <span
                    className="size-2 bg-text-tertiary rounded-full animate-typing-bounce"
                    style={{ animationDelay: '0ms' }}
                />
                <span
                    className="size-2 bg-text-tertiary rounded-full animate-typing-bounce"
                    style={{ animationDelay: '160ms' }}
                />
                <span
                    className="size-2 bg-text-tertiary rounded-full animate-typing-bounce"
                    style={{ animationDelay: '320ms' }}
                />
            </div>
        </div>
    );
};

export default TypingIndicator;
