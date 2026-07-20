import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

type VoiceMessagePlayerProps = {
    audioUrl: string;
    duration?: number;
    isSender?: boolean;
};

const VoiceMessagePlayer: React.FC<VoiceMessagePlayerProps> = ({
    audioUrl,
    duration,
    isSender = false,
}) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [audioDuration, setAudioDuration] = useState(duration || 0);
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateTime = () => setCurrentTime(audio.currentTime);
        const updateDuration = () => setAudioDuration(audio.duration);
        const handleEnded = () => setIsPlaying(false);

        audio.addEventListener('timeupdate', updateTime);
        audio.addEventListener('loadedmetadata', updateDuration);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.removeEventListener('timeupdate', updateTime);
            audio.removeEventListener('loadedmetadata', updateDuration);
            audio.removeEventListener('ended', handleEnded);
        };
    }, []);

    const togglePlayPause = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
        } else {
            audio.play();
        }
        setIsPlaying(!isPlaying);
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const progress = audioDuration > 0 ? (currentTime / audioDuration) * 100 : 0;

    return (
        <div
            className={`flex items-center gap-3 p-3 rounded-2xl max-w-xs shadow-sm ${
                isSender
                    ? 'bg-msg-sent text-msg-sent-text'
                    : 'bg-surface-elevated text-text-primary border border-border-primary'
            }`}
        >
            <button
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className={`flex-shrink-0 size-10 rounded-full flex items-center justify-center transition-colors duration-150 ${
                    isSender
                        ? 'bg-white/20 hover:bg-white/30'
                        : 'bg-brand-500 text-white hover:bg-brand-600'
                }`}
            >
                {isPlaying ? (
                    <Pause className="size-4" />
                ) : (
                    <Play className="size-4 ml-0.5" />
                )}
            </button>

            <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                <div className={`relative h-1 rounded-full overflow-hidden ${isSender ? 'bg-white/20' : 'bg-surface-tertiary'}`}>
                    <div
                        className={`absolute left-0 top-0 h-full transition-all duration-100 rounded-full ${
                            isSender ? 'bg-white' : 'bg-brand-500'
                        }`}
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <div className={`flex justify-between text-[10px] ${isSender ? 'text-white/70' : 'text-text-tertiary'}`}>
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(audioDuration)}</span>
                </div>
            </div>

            <audio ref={audioRef} src={audioUrl} preload="metadata" />
        </div>
    );
};

export default VoiceMessagePlayer;
