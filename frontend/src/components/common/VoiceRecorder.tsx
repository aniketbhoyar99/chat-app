import React, { useRef, useState, useEffect } from "react";
import { useReactMediaRecorder } from "react-media-recorder";
import { Mic, MicOff } from "lucide-react";

export type VoiceRecorderProps = {
    onSend: (audioBlob: Blob) => Promise<void> | void;
    disabled?: boolean;
    className?: string;
};

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
    onSend,
    disabled = false,
    className = "",
}) => {
    const [isRecordingUI, setIsRecordingUI] = useState(false);
    const [isCancelled, setIsCancelled] = useState(false);
    const [timer, setTimer] = useState(0);
    const startX = useRef<number | null>(null);
    const timerRef = useRef<number | null>(null);

    const {
        startRecording,
        stopRecording,
    } = useReactMediaRecorder({
        audio: true,
        video: false,
        onStop: (_url, blob) => {
            if (!isCancelled) {
                onSend(blob);
            }
        },
    });

    useEffect(() => {
        if (isRecordingUI) {
            timerRef.current = setInterval(() => {
                setTimer((t) => t + 1);
            }, 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
            setTimer(0);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRecordingUI]);

    const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
        if (disabled) return;

        setIsCancelled(false);
        setIsRecordingUI(true);
        startX.current =
            "touches" in e ? e.touches[0].clientX : e.clientX;

        startRecording();
    };

    const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (!startX.current) return;

        const currentX =
            "touches" in e ? e.touches[0].clientX : e.clientX;

        if (startX.current - currentX > 80) {
            setIsCancelled(true);
        }
    };

    const handleEnd = () => {
        setIsRecordingUI(false);
        stopRecording();
    };

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            {isRecordingUI && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-medium animate-fade-in">
                    <span className="size-2 rounded-full bg-red-500 animate-pulse" />
                    <span>{new Date(timer * 1000).toISOString().substring(14, 19)}</span>
                    {isCancelled && <span className="text-red-400">Release to cancel</span>}
                </div>
            )}

            <button
                disabled={disabled}
                aria-label={isRecordingUI ? 'Stop recording' : 'Record voice message'}
                onMouseDown={handleStart}
                onMouseMove={handleMove}
                onMouseUp={handleEnd}
                onTouchStart={handleStart}
                onTouchMove={handleMove}
                onTouchEnd={handleEnd}
                className={`
                    size-8 flex items-center justify-center rounded-full transition-all duration-150
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40
                    disabled:opacity-40 disabled:cursor-not-allowed
                    ${isRecordingUI
                        ? 'bg-red-500 text-white scale-110 shadow-md'
                        : 'text-text-secondary hover:text-text-primary hover:bg-surface-tertiary'
                    }
                `}
            >
                {isRecordingUI ? <MicOff className="size-4" /> : <Mic className="size-4" />}
            </button>
        </div>
    );
};

export default VoiceRecorder;
