import type { LucideIcon } from 'lucide-react';

type IconButtonProps = {
    icon: LucideIcon;
    onClick?: () => void;
    label: string;
    variant?: 'ghost' | 'primary' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    className?: string;
    type?: 'button' | 'submit';
};

const sizeClasses = {
    sm: 'size-8',
    md: 'size-9',
    lg: 'size-10',
};

const iconSizeClasses = {
    sm: 'size-4',
    md: 'size-[18px]',
    lg: 'size-5',
};

const variantClasses = {
    ghost: 'text-text-secondary hover:text-text-primary hover:bg-surface-tertiary focus-visible:ring-brand-500/40',
    primary: 'bg-brand-500 text-white hover:bg-brand-600 focus-visible:ring-brand-500/40 shadow-sm',
    danger: 'text-text-secondary hover:text-red-500 hover:bg-red-500/10 focus-visible:ring-red-500/40',
};

const IconButton: React.FC<IconButtonProps> = ({
    icon: Icon,
    onClick,
    label,
    variant = 'ghost',
    size = 'md',
    disabled = false,
    className = '',
    type = 'button',
}) => (
    <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        title={label}
        className={`
            inline-flex items-center justify-center rounded-full
            transition-all duration-150 ease-out
            focus-visible:outline-none focus-visible:ring-2
            disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none
            ${sizeClasses[size]} ${variantClasses[variant]} ${className}
        `}
    >
        <Icon className={iconSizeClasses[size]} />
    </button>
);

export default IconButton;
