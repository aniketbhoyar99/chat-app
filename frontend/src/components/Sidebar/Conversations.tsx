import { MessageSquarePlus } from "lucide-react";
import { useConversationsContext } from "../../contexts/ConversationsContext";
import ConversationItem from "./ConversationItem";
import EmptyState from "../ui/EmptyState";
import { ConversationSkeleton } from "../ui/Skeleton";

const Conversations: React.FC = () => {
    const { filteredConversations, isLoading, isError, searchTerm } = useConversationsContext();

    if (isLoading) {
        return (
            <div className="flex-1 overflow-hidden" aria-label="Loading conversations">
                {Array.from({ length: 6 }).map((_, i) => (
                    <ConversationSkeleton key={i} />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex-1 flex items-center justify-center p-6">
                <EmptyState
                    icon={MessageSquarePlus}
                    title="Something went wrong"
                    description="We couldn't load your conversations. Please refresh the page and try again."
                />
            </div>
        );
    }

    if (filteredConversations.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <EmptyState
                    icon={MessageSquarePlus}
                    title={searchTerm ? 'No results found' : 'No conversations yet'}
                    description={
                        searchTerm
                            ? `No conversations match "${searchTerm}". Try a different search term.`
                            : 'Start a new conversation by adding a friend with their connect code.'
                    }
                />
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto" role="list" aria-label="Conversations">
            {filteredConversations.map((conversation) => (
                <ConversationItem key={conversation.conversationId} {...conversation} />
            ))}
        </div>
    );
};

export default Conversations;
