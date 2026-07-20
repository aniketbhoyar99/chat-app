import type { Conversation } from "../../contexts/ConversationsContext";
import { useAuthStore } from "../../stores/authStore";
import { useConversationStore } from "../../stores/conversationStore";
import { formatConversationTime } from "../../utils/formatDate";
import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";

const ConversationItem: React.FC<Conversation> = ({
    conversationId,
    friend,
    unreadCounts,
    lastMessage,
}) => {
    const { user } = useAuthStore();
    const { selectedConversation, setSelectedConversation } = useConversationStore();

    const unreadCount = user ? unreadCounts[user.id] ?? 0 : 0;
    const hasUnread = unreadCount > 0;
    const isSelected = selectedConversation?.conversationId === conversationId;

    const displayTime = lastMessage?.timestamp
        ? formatConversationTime(new Date(lastMessage.timestamp))
        : '';

    return (
        <div
            role="listitem"
            tabIndex={0}
            aria-selected={isSelected}
            className={`
                group relative px-3 py-3 mx-2 my-0.5 rounded-xl flex items-center gap-3 cursor-pointer
                transition-all duration-150 ease-out
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40
                ${isSelected
                    ? 'bg-brand-50 dark:bg-brand-500/10 shadow-sm'
                    : 'hover:bg-surface-secondary'
                }
            `}
            onClick={() => {
                if (isSelected) {
                    setSelectedConversation(null);
                } else {
                    setSelectedConversation({ conversationId, friend, lastMessage, unreadCounts });
                }
            }}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isSelected) {
                        setSelectedConversation(null);
                    } else {
                        setSelectedConversation({ conversationId, friend, lastMessage, unreadCounts });
                    }
                }
            }}
        >
            {isSelected && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-brand-500 rounded-r-full" />
            )}

            <Avatar
                src={friend.profilePicture}
                alt={friend.username}
                size="md"
                online={friend.online}
            />

            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center gap-2 mb-0.5">
                    <h2 className={`font-semibold truncate text-sm ${hasUnread ? 'text-text-primary' : 'text-text-primary'}`}>
                        {friend.username}
                    </h2>
                    {displayTime && (
                        <span className={`text-[11px] shrink-0 ${hasUnread ? 'text-brand-500 font-medium' : 'text-text-tertiary'}`}>
                            {displayTime}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <p
                        className={`text-sm truncate min-h-[20px] ${
                            hasUnread
                                ? 'text-text-primary font-medium'
                                : 'text-text-secondary'
                        }`}
                    >
                        {lastMessage?.content ?? 'No messages yet'}
                    </p>
                    <Badge count={unreadCount} />
                </div>
            </div>
        </div>
    );
};

export default ConversationItem;
