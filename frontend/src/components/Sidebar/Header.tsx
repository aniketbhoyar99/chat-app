import { Contact, Settings, User } from "lucide-react";
import { useState } from "react";
import AddConversationModal from "./AddConversationModal";
import ProfileModal from "../Profile/ProfileModal";
import MenuBar from "../ui/MenuBar";
import ThemeToggle from "../ui/ThemeToggle";
import IconButton from "../ui/IconButton";

const Header: React.FC = () => {
    const [isOpen, setIsOpen] = useState({
        addConversation: false,
        profile: false,
    });

    const menuItems = [
        {
            id: "profile",
            label: "Profile",
            icon: <User className="size-4" />,
            onClick: () => {
                setIsOpen({ addConversation: false, profile: true });
            },
        },
    ];

    return (
        <>
            <div className="px-4 py-4 flex items-center justify-between border-b border-border-primary bg-surface-primary">
                <div>
                    <h1 className="text-lg font-bold text-text-primary tracking-tight">Messages</h1>
                    <p className="text-xs text-text-tertiary mt-0.5">Your conversations</p>
                </div>
                <div className="flex items-center gap-1">
                    <ThemeToggle />
                    <IconButton
                        icon={Contact}
                        label="Add conversation"
                        onClick={() => setIsOpen({ addConversation: true, profile: false })}
                    />
                    <MenuBar
                        trigger={
                            <IconButton icon={Settings} label="Settings" />
                        }
                        items={menuItems}
                    />
                </div>
            </div>

            <AddConversationModal
                isOpen={isOpen.addConversation}
                onClose={() => setIsOpen({ addConversation: false, profile: false })}
            />

            <ProfileModal
                isOpen={isOpen.profile}
                onClose={() => setIsOpen({ addConversation: false, profile: false })}
            />
        </>
    );
};

export default Header;
