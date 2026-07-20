import React from 'react';
import { ExternalLink } from 'lucide-react';

type LinkPreviewProps = {
    title?: string;
    description?: string;
    images?: string[];
    url?: string;
    siteName?: string;
    favicon?: string;
    isSender?: boolean;
};

const LinkPreview: React.FC<LinkPreviewProps> = ({
    title,
    description,
    images,
    url,
    siteName,
    favicon,
    isSender = false,
}) => {
    if (!url) return null;

    const handleClick = () => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    return (
        <div
            onClick={handleClick}
            role="link"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter') handleClick();
            }}
            className={`
                mt-2 border rounded-xl overflow-hidden cursor-pointer
                transition-all duration-150 max-w-sm
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40
                ${isSender
                    ? 'border-white/20 hover:bg-white/10'
                    : 'border-border-primary hover:bg-surface-secondary'
                }
            `}
        >
            {images && images.length > 0 && (
                <div className="w-full h-36 bg-surface-tertiary">
                    <img
                        src={images[0]}
                        alt={title || 'Link preview'}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                        }}
                    />
                </div>
            )}

            <div className={`p-3 ${isSender ? 'bg-white/5' : 'bg-surface-secondary'}`}>
                {(siteName || favicon) && (
                    <div className="flex items-center gap-2 mb-1">
                        {favicon && (
                            <img
                                src={favicon}
                                alt=""
                                className="w-4 h-4 rounded-sm"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                }}
                            />
                        )}
                        {siteName && (
                            <span className={`text-[10px] uppercase tracking-wide font-medium ${isSender ? 'text-white/60' : 'text-text-tertiary'}`}>
                                {siteName}
                            </span>
                        )}
                    </div>
                )}

                {title && (
                    <h3 className={`text-sm font-semibold line-clamp-2 mb-1 ${isSender ? 'text-white' : 'text-text-primary'}`}>
                        {title}
                    </h3>
                )}

                {description && (
                    <p className={`text-xs line-clamp-2 mb-2 ${isSender ? 'text-white/70' : 'text-text-secondary'}`}>
                        {description}
                    </p>
                )}

                <div className={`flex items-center gap-1 text-xs ${isSender ? 'text-white/60' : 'text-brand-500'}`}>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span className="truncate">{new URL(url).hostname}</span>
                </div>
            </div>
        </div>
    );
};

export default LinkPreview;
