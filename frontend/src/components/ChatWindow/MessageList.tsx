import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useMessages } from "../../hooks/useMessages";
import { useConversationStore } from "../../stores/conversationStore";
import MessageItem from "./MessageItem";
import { useAuthStore } from "../../stores/authStore";
import { useSocketContext } from "../../contexts/SocketContext";
import { useMessageListen } from "../../hooks/useMessageListen";
import { useTypingListen } from "../../hooks/useTypingListen";
import TypingIndicator from "./TypingIndicator";
import DateSeparator from "../ui/DateSeparator";
import { MessageSkeleton } from "../ui/Skeleton";
import { getDateSeparatorLabel, isSameDay, shouldGroupMessages } from "../../utils/formatDate";
import type { Message } from "../../services/messageService";

type MessageWithMeta = Message & {
    showAvatar: boolean;
    isGrouped: boolean;
    isLastInGroup: boolean;
    showDateSeparator: boolean;
    dateLabel: string;
};

const MessageList: React.FC = () => {
    const { selectedConversation } = useConversationStore();
    const { user } = useAuthStore();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [showJumpButton, setShowJumpButton] = useState(false);
    const isNearBottomRef = useRef(true);

    const {
        data,
        isLoading,
        handleLoadMore,
        isFetchingNextPage,
        hasNextPage,
    } = useMessages(selectedConversation?.conversationId, containerRef);

    const { socket } = useSocketContext();
    const previousConversationIdRef = useRef<string | null>(null);

    const allMessages = useMemo(
        () => data?.pages.slice().reverse().flatMap((page) => page.messages) ?? [],
        [data]
    );

    const messagesWithMeta: MessageWithMeta[] = useMemo(() => {
        return allMessages.map((message, index) => {
            const prev = index > 0 ? allMessages[index - 1] : null;
            const next = index < allMessages.length - 1 ? allMessages[index + 1] : null;

            const currentDate = new Date(message.createdAt);
            const prevDate = prev ? new Date(prev.createdAt) : null;
            const nextDate = next ? new Date(next.createdAt) : null;

            const sameSenderAsPrev = prev ? prev.sender._id === message.sender._id : false;
            const sameSenderAsNext = next ? next.sender._id === message.sender._id : false;

            const isGrouped = prevDate
                ? shouldGroupMessages(prevDate, currentDate, sameSenderAsPrev)
                : false;

            const isLastInGroup = !nextDate || !shouldGroupMessages(currentDate, nextDate, sameSenderAsNext);

            const showDateSeparator = !prevDate || !isSameDay(prevDate, currentDate);

            return {
                ...message,
                showAvatar: isLastInGroup,
                isGrouped,
                isLastInGroup,
                showDateSeparator,
                dateLabel: getDateSeparatorLabel(currentDate),
            };
        });
    }, [allMessages]);

    const scrollToBottom = useCallback((smooth = true) => {
        if (!containerRef.current) return;
        containerRef.current.scrollTo({
            top: containerRef.current.scrollHeight,
            behavior: smooth ? 'smooth' : 'auto',
        });
    }, []);

    const handleScroll = useCallback(() => {
        if (!containerRef.current) return;
        const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
        isNearBottomRef.current = distanceFromBottom < 80;
        setShowJumpButton(distanceFromBottom > 200);
    }, []);

    useEffect(() => {
        if (!selectedConversation?.conversationId) return;

        if (data?.pages.length && previousConversationIdRef.current !== selectedConversation.conversationId) {
            setTimeout(() => scrollToBottom(false), 0);
            previousConversationIdRef.current = selectedConversation.conversationId;
        }

        socket?.emit("conversation:mark-as-read", {
            conversationId: selectedConversation?.conversationId,
            userId: user?.id,
            friendId: selectedConversation?.friend.id,
        });
    }, [data, selectedConversation, socket, user, scrollToBottom]);

    useMessageListen(selectedConversation?.conversationId, selectedConversation?.friend.id, containerRef);

    const { isTyping } = useTypingListen(
        selectedConversation?.friend.id,
        containerRef
    );

    useEffect(() => {
        if (isNearBottomRef.current && isTyping) {
            scrollToBottom();
        }
    }, [isTyping, scrollToBottom]);

    if (isLoading) {
        return (
            <div className="flex-1 chat-pattern overflow-hidden p-4">
                <MessageSkeleton />
                <MessageSkeleton isSent />
                <MessageSkeleton />
                <MessageSkeleton isSent />
                <MessageSkeleton />
            </div>
        );
    }

    return (
        <div className="relative flex-1 min-h-0">
            <div
                ref={containerRef}
                onScroll={handleScroll}
                className="absolute inset-0 chat-pattern overflow-y-auto px-4 py-4 scroll-smooth"
                role="log"
                aria-live="polite"
                aria-label="Messages"
            >
                {hasNextPage && (
                    <div className="flex justify-center mb-4">
                        <button
                            type="button"
                            className="px-4 py-1.5 text-xs font-medium bg-surface-elevated text-text-secondary border border-border-primary rounded-full hover:bg-surface-tertiary hover:text-text-primary transition-all duration-150 cursor-pointer shadow-sm disabled:opacity-50"
                            onClick={handleLoadMore}
                            disabled={isFetchingNextPage}
                        >
                            {isFetchingNextPage ? 'Loading...' : 'Load earlier messages'}
                        </button>
                    </div>
                )}

                {messagesWithMeta.map((message) => (
                    <div key={message._id}>
                        {message.showDateSeparator && (
                            <DateSeparator label={message.dateLabel} />
                        )}
                        <MessageItem
                            {...message}
                            friendProfilePicture={selectedConversation?.friend.profilePicture}
                            friendUsername={selectedConversation?.friend.username}
                        />
                    </div>
                ))}

                {isTyping && <TypingIndicator />}
            </div>

            {showJumpButton && (
                <button
                    type="button"
                    onClick={() => scrollToBottom()}
                    className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-surface-elevated text-text-primary border border-border-primary rounded-full shadow-md hover:shadow-lg hover:bg-surface-tertiary transition-all duration-200 animate-scale-in"
                    aria-label="Jump to latest messages"
                >
                    <ChevronDown className="size-4" />
                    Latest
                </button>
            )}
        </div>
    );
};

export default MessageList;
