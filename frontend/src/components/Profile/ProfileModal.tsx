import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import Modal from "../ui/Modal";
import { RHFInput } from "../ui/RHFInput";
import { RHFUpload } from "../ui/RHFUpload";
import { useAuth } from "../../hooks/useAuth";
import { authService } from "../../services/authService";

const validationSchema = z.object({
    fullName: z.string().min(3, "Name must be at least 3 characters").max(30),
    username: z.string().min(3, "Username must be at least 3 characters").max(30),
    email: z.string().email("Invalid email"),
    password: z.string().min(6, "Password must be at least 6 characters").optional().or(z.literal("")),
    profilePicture: z.any().optional(),
});

type ProfileForm = z.infer<typeof validationSchema>;

interface ProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
    const { data: authData } = useAuth();
    const user = authData?.user;
    const queryClient = useQueryClient();

    const { control, handleSubmit, reset, formState: { isSubmitting } } = useForm<ProfileForm>({
        resolver: zodResolver(validationSchema),
        defaultValues: {
            fullName: "",
            username: "",
            email: "",
            password: "",
            profilePicture: undefined,
        },
    });

    useEffect(() => {
        if (isOpen && user) {
            reset({
                fullName: user.fullName || "",
                username: user.username || "",
                email: user.email || "",
                password: "",
                profilePicture: undefined,
            });
        }
    }, [isOpen, user, reset]);

    const onSubmit = async (data: ProfileForm) => {
        try {
            const formData = new FormData();
            formData.append("fullName", data.fullName);
            formData.append("username", data.username);
            formData.append("email", data.email);

            if (data.password && data.password.trim() !== "") {
                formData.append("password", data.password);
            }

            if (data.profilePicture instanceof File) {
                formData.append("profilePicture", data.profilePicture);
            }

            await authService.updateProfile(formData);

            await queryClient.invalidateQueries({ queryKey: ['auth'] });

            toast.success("Profile updated successfully!");
            onClose();
        } catch (error: any) {
            console.error("Profile update error:", error);
            toast.error(error?.response?.data?.message || "Failed to update profile");
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Edit Profile"
            size="md"
        >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <RHFInput
                    name="fullName"
                    label="Full Name"
                    placeholder="Enter your full name"
                    control={control}
                />
                <RHFInput
                    name="username"
                    label="Username"
                    placeholder="Enter your username"
                    control={control}
                />
                <RHFInput
                    name="email"
                    label="Email"
                    placeholder="Enter your email"
                    control={control}
                />
                <RHFInput
                    name="password"
                    label="Password (leave empty to keep current)"
                    placeholder="Enter new password"
                    type="password"
                    control={control}
                />
                <RHFUpload
                    name="profilePicture"
                    label="Profile Picture"
                    control={control}
                />

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex justify-center items-center bg-sky-500 text-white py-2 rounded-lg hover:bg-sky-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? <Loader2 className="animate-spin size-5" /> : "Update Profile"}
                </button>
            </form>
        </Modal>
    );
};

export default ProfileModal;
