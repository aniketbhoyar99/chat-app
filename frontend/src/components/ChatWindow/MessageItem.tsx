import type { Message } from "../../services/messageService";
import { useAuthStore } from "../../stores/authStore";
import VoiceMessagePlayer from "./VoiceMessagePlayer";
import LinkPreview from "./LinkPreview";
import Avatar from "../ui/Avatar";
import { formatMessageTime } from "../../utils/formatDate";
import { Check, CheckCheck } from "lucide-react";

type MessageItemProps = Message & {
    showAvatar?: boolean;
    isGrouped?: boolean;
    isLastInGroup?: boolean;
    friendProfilePicture?: string;
    friendUsername?: string;
};

const MessageItem: React.FC<MessageItemProps> = ({
    sender,
    content,
    messageType,
    audioUrl,
    audioDuration,
    linkPreview,
    read,
    createdAt,
    showAvatar = true,
    isGrouped = false,
    isLastInGroup = true,
    friendProfilePicture,
    friendUsername,
}) => {
    const { user } = useAuthStore();
    const userIsSender = sender._id === user?.id;
    const displayTime = formatMessageTime(new Date(createdAt));

    const renderContent = () => {
        if (messageType === 'voice' && audioUrl) {
            return (
                <VoiceMessagePlayer
                    audioUrl={audioUrl}
                    duration={audioDuration}
                    isSender={userIsSender}
                />
            );
        }

        return (
            <>
                <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                    {content}
                </p>
                {linkPreview && (
                    <LinkPreview
                        title={linkPreview.title}
                        description={linkPreview.description}
                        images={linkPreview.images}
                        url={linkPreview.url}
                        siteName={linkPreview.siteName}
                        favicon={linkPreview.favicon}
                        isSender={userIsSender}
                    />
                )}
            </>
        );
    };

    const bubbleRadius = userIsSender
        ? `${isGrouped ? 'rounded-2xl rounded-tr-md' : 'rounded-2xl rounded-br-md'}`
        : `${isGrouped ? 'rounded-2xl rounded-tl-md' : 'rounded-2xl rounded-bl-md'}`;

    const marginClass = isGrouped ? 'mb-0.5' : 'mb-3';

    if (userIsSender) {
        return (
            <div className={`flex justify-end group ${marginClass}`}>
                <div
                    className={`
                        relative max-w-[75%] sm:max-w-[65%] lg:max-w-md
                        ${messageType === 'voice' ? '' : `${bubbleRadius} px-3.5 py-2 bg-msg-sent text-msg-sent-text shadow-sm`}
                        transition-all duration-150
                    `}
                >
                    {renderContent()}
                    {messageType !== 'voice' && isLastInGroup && (
                        <div className="flex items-center justify-end gap-1 mt-1">
                            <span className="text-[10px] text-white/70">{displayTime}</span>
                            {read ? (
                                <CheckCheck className="size-3 text-white/70" aria-label="Read" />
                            ) : (
                                <Check className="size-3 text-white/70" aria-label="Sent" />
                            )}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className={`flex items-end gap-2 group ${marginClass}`}>
            <div className="w-8 shrink-0">
                {showAvatar ? (
                    <Avatar
                        src={friendProfilePicture}
                        alt={friendUsername ?? sender.username}
                        size="sm"
                    />
                ) : (
                    <div className="size-8" aria-hidden="true" />
                )}
            </div>
            <div
                className={`
                    relative max-w-[75%] sm:max-w-[65%] lg:max-w-md
                    ${messageType === 'voice' ? '' : `${bubbleRadius} px-3.5 py-2 bg-msg-received text-msg-received-text border border-border-primary shadow-sm`}
                    transition-all duration-150
                `}
            >
                {renderContent()}
                {messageType !== 'voice' && isLastInGroup && (
                    <span className="text-[10px] text-text-tertiary mt-1 block">
                        {displayTime}
                    </span>
                )}
            </div>
        </div>
    );
};

export default MessageItem;
