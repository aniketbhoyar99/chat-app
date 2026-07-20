type DateSeparatorProps = {
    label: string;
};

const DateSeparator: React.FC<DateSeparatorProps> = ({ label }) => (
    <div className="flex items-center justify-center my-5" role="separator" aria-label={label}>
        <div className="flex items-center gap-3 w-full max-w-xs">
            <div className="flex-1 h-px bg-border-primary" />
            <span className="text-[11px] font-medium text-text-tertiary uppercase tracking-wider px-2 shrink-0">
                {label}
            </span>
            <div className="flex-1 h-px bg-border-primary" />
        </div>
    </div>
);

export default DateSeparator;
