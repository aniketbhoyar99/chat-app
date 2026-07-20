type BadgeProps = {
    count: number;
    className?: string;
};

const Badge: React.FC<BadgeProps> = ({ count, className = '' }) => {
    if (count <= 0) return null;

    const display = count > 99 ? '99+' : count;

    return (
        <span
            className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-[11px] font-semibold text-white bg-brand-500 rounded-full shrink-0 ${className}`}
            aria-label={`${count} unread messages`}
        >
            {display}
        </span>
    );
};

export default Badge;
