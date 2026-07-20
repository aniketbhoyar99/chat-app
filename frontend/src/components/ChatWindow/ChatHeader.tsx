import type React from "react";
import { ArrowLeft, EllipsisVertical, Trash } from "lucide-react";
import { useConversationStore } from "../../stores/conversationStore";
import VideoCall from "./VideoCall";
import MenuBar from "../ui/MenuBar";
import { clearChat } from "../../services/messageService";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import Avatar from "../ui/Avatar";
import IconButton from "../ui/IconButton";

const ChatHeader: React.FC = () => {
    const { selectedConversation, setSelectedConversation }: any = useConversationStore();
    const queryClient = useQueryClient();

    const menuItems = [
        {
            id: "clear-chat",
            label: "Clear chat",
            icon: <Trash className="size-4" />,
            onClick: () => {
                if (!selectedConversation?.conversationId) return;
                clearChat(selectedConversation?.conversationId)
                    .then(() => {
                        toast.success("Chat cleared successfully");
                        queryClient.invalidateQueries({
                            queryKey: ["messages", selectedConversation?.conversationId],
                        });
                    })
                    .catch(() => {
                        toast.error("Failed to clear chat");
                    });
            },
        },
    ];

    const friend = selectedConversation?.friend;

    return (
        <header className="px-4 py-3 border-b border-border-primary bg-surface-primary/80 backdrop-blur-md flex items-center justify-between shrink-0 z-10">
            <div className="flex items-center gap-3 min-w-0">
                <IconButton
                    icon={ArrowLeft}
                    label="Back to conversations"
                    className="sm:hidden shrink-0"
                    onClick={() => setSelectedConversation(null)}
                />
                <Avatar
                    src={friend?.profilePicture}
                    alt={friend?.username ?? 'User'}
                    size="md"
                    online={friend?.online}
                />
                <div className="min-w-0">
                    <h2 className="font-semibold text-text-primary truncate">
                        {friend?.username}
                    </h2>
                    <p
                        className={`text-xs ${
                            friend?.online ? 'text-green-500' : 'text-text-tertiary'
                        }`}
                    >
                        {friend?.online ? 'Online' : 'Offline'}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
                <VideoCall receiverId={friend?.id} />
                <MenuBar
                    trigger={<IconButton icon={EllipsisVertical} label="More options" />}
                    items={menuItems}
                />
            </div>
        </header>
    );
};

export default ChatHeader;
