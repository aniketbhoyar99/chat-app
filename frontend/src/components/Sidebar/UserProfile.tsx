import { LogOut } from "lucide-react";
import { useAuthStore } from "../../stores/authStore";
import { useQueryClient } from "@tanstack/react-query";
import { authService } from "../../services/authService";
import { useNavigate } from "react-router";
import { useConversationStore } from "../../stores/conversationStore";
import Avatar from "../ui/Avatar";
import IconButton from "../ui/IconButton";

const UserProfile: React.FC = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const { selectedConversation, setSelectedConversation } = useConversationStore();
    const queryClient = useQueryClient();

    const logoutUser = async () => {
        await authService.logout();
        logout();
        await queryClient.removeQueries();

        if (selectedConversation) {
            setSelectedConversation(null);
        }

        return navigate('/auth');
    };

    return (
        <div className="px-4 py-3 border-t border-border-primary bg-surface-primary flex items-center gap-3">
            <Avatar
                src={user?.profilePicture}
                alt={user?.username ?? 'User'}
                size="md"
                online={true}
            />
            <div className="flex-1 min-w-0">
                <h2 className="font-semibold truncate text-sm text-text-primary">{user?.username}</h2>
                <p className="text-xs text-text-tertiary truncate">
                    Code: {user?.connectCode}
                </p>
            </div>
            <IconButton
                icon={LogOut}
                label="Log out"
                variant="danger"
                onClick={() => logoutUser()}
            />
        </div>
    );
};

export default UserProfile;
