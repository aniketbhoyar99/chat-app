import type { LucideIcon } from 'lucide-react';

type EmptyStateProps = {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: React.ReactNode;
};

const EmptyState: React.FC<EmptyStateProps> = ({
    icon: Icon,
    title,
    description,
    action,
}) => (
    <div className="flex flex-col items-center justify-center text-center px-8 py-12 animate-fade-in">
        <div className="relative mb-6">
            <div className="size-24 rounded-3xl bg-brand-50 dark:bg-brand-50/10 flex items-center justify-center">
                <Icon className="size-10 text-brand-500" strokeWidth={1.5} />
            </div>
            <div className="absolute -bottom-1 -right-1 size-8 rounded-full bg-surface-elevated border border-border-primary flex items-center justify-center shadow-sm">
                <div className="size-2 rounded-full bg-brand-400 animate-pulse" />
            </div>
        </div>
        <h3 className="text-lg font-semibold text-text-primary mb-2">{title}</h3>
        <p className="text-sm text-text-secondary max-w-sm leading-relaxed">{description}</p>
        {action && <div className="mt-6">{action}</div>}
    </div>
);

export default EmptyState;
