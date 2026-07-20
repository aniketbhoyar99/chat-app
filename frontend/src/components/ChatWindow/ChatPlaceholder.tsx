import { MessagesSquare } from "lucide-react";
import EmptyState from "../ui/EmptyState";

const ChatPlaceholder: React.FC = () => {
    return (
        <div className="flex-1 chat-pattern flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-surface-primary/20 to-surface-primary/60 pointer-events-none" />

            <div className="relative z-10 max-w-md">
                <EmptyState
                    icon={MessagesSquare}
                    title="Welcome to Chatty"
                    description="Select a conversation from the sidebar to start messaging. Your messages are end-to-end encrypted and delivered in real-time."
                />
            </div>

            <div className="relative z-10 mt-8 flex items-center gap-6 text-text-tertiary">
                <div className="flex flex-col items-center gap-2">
                    <div className="size-10 rounded-xl bg-surface-elevated border border-border-primary flex items-center justify-center shadow-sm">
                        <span className="text-lg">💬</span>
                    </div>
                    <span className="text-xs">Text</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                    <div className="size-10 rounded-xl bg-surface-elevated border border-border-primary flex items-center justify-center shadow-sm">
                        <span className="text-lg">🎤</span>
                    </div>
                    <span className="text-xs">Voice</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                    <div className="size-10 rounded-xl bg-surface-elevated border border-border-primary flex items-center justify-center shadow-sm">
                        <span className="text-lg">📹</span>
                    </div>
                    <span className="text-xs">Video</span>
                </div>
            </div>
        </div>
    );
};

export default ChatPlaceholder;
