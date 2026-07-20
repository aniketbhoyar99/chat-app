type SkeletonProps = {
    className?: string;
    variant?: 'text' | 'circular' | 'rectangular';
};

const Skeleton: React.FC<SkeletonProps> = ({
    className = '',
    variant = 'rectangular',
}) => {
    const variantClass = {
        text: 'h-4 rounded-md',
        circular: 'rounded-full',
        rectangular: 'rounded-lg',
    }[variant];

    return (
        <div
            className={`animate-shimmer bg-surface-tertiary ${variantClass} ${className}`}
            aria-hidden="true"
        />
    );
};

export const ConversationSkeleton: React.FC = () => (
    <div className="flex items-center gap-3 px-4 py-3.5">
        <Skeleton variant="circular" className="size-11 shrink-0" />
        <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3 w-44" />
        </div>
        <Skeleton className="h-3 w-10 shrink-0" />
    </div>
);

export const MessageSkeleton: React.FC<{ isSent?: boolean }> = ({ isSent = false }) => (
    <div className={`flex mb-3 ${isSent ? 'justify-end' : 'justify-start'}`}>
        {!isSent && <Skeleton variant="circular" className="size-8 mr-2 shrink-0" />}
        <Skeleton className={`h-14 ${isSent ? 'w-48 rounded-2xl rounded-br-md' : 'w-56 rounded-2xl rounded-bl-md'}`} />
    </div>
);

export default Skeleton;
