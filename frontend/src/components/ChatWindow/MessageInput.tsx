import { useEffect, useRef, useState } from "react";
import { Send, Smile, X, Paperclip } from "lucide-react";
import EmojiPicker from 'emoji-picker-react';
import type { EmojiClickData } from 'emoji-picker-react';

import { useAuthStore } from "../../stores/authStore";
import { useConversationStore } from "../../stores/conversationStore";
import { useSocketContext } from "../../contexts/SocketContext";
import VoiceRecorder from "../common/VoiceRecorder";
import IconButton from "../ui/IconButton";

const MessageInput: React.FC = () => {
    const { user } = useAuthStore();
    const { selectedConversation }: any = useConversationStore();
    const { socket } = useSocketContext();
    const [message, setMessage] = useState('');
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);

    const typingTimeoutRef = useRef<number | null>(null);
    const isTypingRef = useRef(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const emojiPickerRef = useRef<HTMLDivElement>(null);

    const emitTyping = (isTyping: boolean) => {
        if (!socket || !user || !selectedConversation) return;

        socket.emit("conversation:typing", {
            userId: user.id,
            friendId: selectedConversation.friend.id,
            isTyping,
        });
        isTypingRef.current = isTyping;
    };

    const sendVoiceMessage = (blob: Blob) => {
        if (!socket || !user || !selectedConversation) {
            console.error("Cannot send voice message: missing socket, user, or conversation");
            return;
        }

        console.log("🎤 Sending voice message...");

        const reader = new FileReader();

        reader.onloadend = () => {
            const base64String = reader.result as string;

            const payload = {
                conversationId: selectedConversation.conversationId,
                userId: user.id,
                friendId: selectedConversation.friend.id,
                audioData: base64String,
            };

            socket.emit("conversation:send-voice-message", payload);
            setAudioBlob(null);
            if (audioPreviewUrl) {
                URL.revokeObjectURL(audioPreviewUrl);
                setAudioPreviewUrl(null);
            }
        };

        reader.onerror = (error) => {
            console.error("Error reading audio blob:", error);
        };

        reader.readAsDataURL(blob);
    };

    const handleSendMessage = () => {
        if (!user || !socket) return;

        if (audioBlob) {
            sendVoiceMessage(audioBlob);
            return;
        }

        if (message.trim() === '') return;

        socket.emit("conversation:send-message", {
            conversationId: selectedConversation.conversationId,
            userId: user.id,
            friendId: selectedConversation.friend.id,
            content: message.trim(),
        });

        setMessage('');

        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }

        if (isTypingRef.current) {
            emitTyping(false);
        }
    };

    const handleOnChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value);

        if (!isTypingRef.current) {
            emitTyping(true);
        }

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            emitTyping(false);
        }, 500) as unknown as number;
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const adjustTextareaHeight = () => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    };

    const handleEmojiClick = (emojiData: EmojiClickData) => {
        setMessage((prevMessage) => prevMessage + emojiData.emoji);
        textareaRef.current?.focus();
    };

    const handleEmojiToggle = () => {
        setShowEmojiPicker((prev) => !prev);
    };

    useEffect(() => {
        adjustTextareaHeight();
    }, [message]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
                setShowEmojiPicker(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
            if (audioPreviewUrl) {
                URL.revokeObjectURL(audioPreviewUrl);
            }
        };
    }, [audioPreviewUrl]);

    const handleVoiceRecorded = (blob: Blob) => {
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioPreviewUrl(url);
        setMessage('');
    };

    const handleCancelVoice = () => {
        if (audioPreviewUrl) {
            URL.revokeObjectURL(audioPreviewUrl);
        }
        setAudioBlob(null);
        setAudioPreviewUrl(null);
    };

    const handleSelectFile = () => {
        // Stub preserved — file upload not yet implemented
    };

    if (!selectedConversation) return null;

    const canSend = audioBlob || message.trim() !== '';

    return (
        <div className="relative shrink-0 border-t border-border-primary bg-surface-primary px-4 py-3">
            {audioBlob && audioPreviewUrl && (
                <div className="mb-3 flex items-center gap-3 bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/20 p-3 rounded-xl animate-fade-in">
                    <span className="text-sm text-brand-600 dark:text-brand-400 font-medium shrink-0">
                        Voice message
                    </span>
                    <audio controls src={audioPreviewUrl} className="flex-1 h-8 min-w-0">
                        Your browser does not support audio.
                    </audio>
                    <IconButton
                        icon={X}
                        label="Cancel voice message"
                        variant="danger"
                        size="sm"
                        onClick={handleCancelVoice}
                    />
                </div>
            )}

            <div className="flex items-end gap-2">
                <div className="flex items-center gap-0.5 shrink-0 pb-1">
                    <IconButton
                        icon={Paperclip}
                        label="Attach file"
                        size="sm"
                        onClick={handleSelectFile}
                    />
                </div>

                <div className="flex-1 relative">
                    <textarea
                        ref={textareaRef}
                        placeholder={audioBlob ? "Voice message ready — click send" : "Type a message..."}
                        aria-label="Message input"
                        rows={1}
                        className="w-full text-sm bg-surface-secondary text-text-primary placeholder:text-text-tertiary rounded-2xl py-2.5 px-4 pr-20 border border-border-primary focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 resize-none transition-all duration-150 max-h-[120px]"
                        value={message}
                        onChange={handleOnChange}
                        onKeyDown={handleKeyDown}
                        disabled={!!audioBlob}
                    />

                    {!audioBlob && (
                        <div className="absolute right-2 bottom-1.5 flex items-center gap-0.5">
                            <IconButton
                                icon={Smile}
                                label="Add emoji"
                                size="sm"
                                onClick={handleEmojiToggle}
                            />
                            <VoiceRecorder onSend={handleVoiceRecorded} />
                        </div>
                    )}
                </div>

                <IconButton
                    icon={Send}
                    label="Send message"
                    variant="primary"
                    size="lg"
                    disabled={!canSend}
                    onClick={handleSendMessage}
                    className="shrink-0 mb-0.5"
                />
            </div>

            <p className="text-[10px] text-text-tertiary mt-2 text-center hidden sm:block">
                Press <kbd className="px-1 py-0.5 bg-surface-tertiary rounded text-text-secondary font-mono text-[10px]">Enter</kbd> to send, <kbd className="px-1 py-0.5 bg-surface-tertiary rounded text-text-secondary font-mono text-[10px]">Shift+Enter</kbd> for new line
            </p>

            {showEmojiPicker && !audioBlob && (
                <div
                    ref={emojiPickerRef}
                    className="absolute bottom-full right-4 mb-2 z-50 animate-scale-in shadow-lg rounded-xl overflow-hidden"
                >
                    <EmojiPicker onEmojiClick={handleEmojiClick} open={showEmojiPicker} />
                </div>
            )}
        </div>
    );
};

export default MessageInput;
