type AvatarSize = 'xs' | 'sm' | 'md' | 'lg';

type AvatarProps = {
    src?: string;
    alt: string;
    size?: AvatarSize;
    online?: boolean;
    className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
    xs: 'size-7 text-[10px]',
    sm: 'size-8 text-xs',
    md: 'size-10 text-sm',
    lg: 'size-12 text-base',
};

const statusSizeClasses: Record<AvatarSize, string> = {
    xs: 'size-2 border',
    sm: 'size-2.5 border-[1.5px]',
    md: 'size-3 border-2',
    lg: 'size-3.5 border-2',
};

const getInitials = (name: string): string => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
};

const getColorFromName = (name: string): string => {
    const colors = [
        'bg-brand-500',
        'bg-violet-500',
        'bg-emerald-500',
        'bg-amber-500',
        'bg-rose-500',
        'bg-cyan-500',
        'bg-indigo-500',
        'bg-pink-500',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
};

const Avatar: React.FC<AvatarProps> = ({
    src,
    alt,
    size = 'md',
    online,
    className = '',
}) => {
    const showStatus = online !== undefined;

    return (
        <div className={`relative inline-flex shrink-0 ${className}`}>
            {src ? (
                <img
                    src={src}
                    alt={alt}
                    className={`${sizeClasses[size]} rounded-full object-cover ring-2 ring-surface-primary`}
                />
            ) : (
                <div
                    className={`${sizeClasses[size]} ${getColorFromName(alt)} rounded-full flex items-center justify-center font-semibold text-white ring-2 ring-surface-primary`}
                    aria-hidden="true"
                >
                    {getInitials(alt)}
                </div>
            )}
            {showStatus && (
                <span
                    className={`absolute bottom-0 right-0 ${statusSizeClasses[size]} rounded-full border-surface-primary ${
                        online ? 'bg-green-500' : 'bg-text-tertiary'
                    }`}
                    aria-label={online ? 'Online' : 'Offline'}
                />
            )}
        </div>
    );
};

export default Avatar;
