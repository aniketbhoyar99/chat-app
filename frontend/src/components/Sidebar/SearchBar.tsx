import { Search, X } from "lucide-react";
import { useConversationsContext } from "../../contexts/ConversationsContext";

const SearchBar: React.FC = () => {
    const { searchTerm, setSearchTerm } = useConversationsContext();

    return (
        <div className="px-4 py-3 border-b border-border-primary bg-surface-primary">
            <div className="relative">
                <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-text-tertiary pointer-events-none"
                    aria-hidden="true"
                />
                <input
                    type="text"
                    placeholder="Search conversations..."
                    aria-label="Search conversations"
                    className="w-full text-sm bg-surface-secondary text-text-primary placeholder:text-text-tertiary rounded-xl py-2.5 pl-9 pr-9 border border-border-primary focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all duration-150"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                    <button
                        type="button"
                        onClick={() => setSearchTerm('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary transition-colors"
                        aria-label="Clear search"
                    >
                        <X className="size-4" />
                    </button>
                )}
            </div>
        </div>
    );
};

export default SearchBar;
