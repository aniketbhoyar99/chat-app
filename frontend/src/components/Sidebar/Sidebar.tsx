import { ConversationsProvider } from "../../contexts/ConversationsContext";
import Conversations from "./Conversations";
import Header from "./Header";
import SearchBar from "./SearchBar";
import UserProfile from "./UserProfile";

const Sidebar: React.FC = () => {
    return (
        <div className="h-full bg-surface-primary border-r border-border-primary flex flex-col shadow-sm">
            <Header />
            <ConversationsProvider>
                <SearchBar />
                <Conversations />
            </ConversationsProvider>
            <UserProfile />
        </div>
    );
};

export default Sidebar;
