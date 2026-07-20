import { X } from "lucide-react";
import IconButton from "./IconButton";

type ModalProps = {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    size?: "sm" | "md" | "lg";
};

const Modal: React.FC<ModalProps> = ({
    isOpen,
    onClose,
    title,
    children,
    footer,
    size = 'md',
}) => {
    if (!isOpen) return null;

    const sizeClass = {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg",
    };

    return (
        <div
            className="fixed inset-0 bg-surface-overlay flex justify-center items-center z-50 p-4 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? 'modal-title' : undefined}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className={`
                    bg-surface-elevated rounded-2xl shadow-lg w-full ${sizeClass[size]} p-6
                    border border-border-primary animate-scale-in
                `}
            >
                <div className="flex justify-between items-center mb-4">
                    {title && (
                        <h2 id="modal-title" className="text-lg text-text-primary font-semibold">
                            {title}
                        </h2>
                    )}
                    <IconButton
                        icon={X}
                        label="Close modal"
                        onClick={onClose}
                        className={title ? '' : 'ml-auto'}
                    />
                </div>

                <div className="mb-4">{children}</div>

                {footer && <div className="mt-4">{footer}</div>}
            </div>
        </div>
    );
};

export default Modal;
