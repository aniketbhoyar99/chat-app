import React from "react";
import { useForm } from "react-hook-form";
import { RHFInput } from "../../components/ui/RHFInput";
import { z } from "zod";
import { RHFUpload } from "../../components/ui/RHFUpload";
import { zodResolver } from "@hookform/resolvers/zod";

const validationSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters").max(50),
    email: z.string().email("Invalid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    profilePicture: z.any().optional(),
});

type ProfileForm = z.infer<typeof validationSchema>;

const Profile: React.FC = () => {
    const { control, handleSubmit } = useForm<ProfileForm>({
        resolver: zodResolver(validationSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            profilePicture: undefined,
        },
    });

    console.log("========================>>>>>.");

    const onSubmit = (data: ProfileForm) => {
        console.log("Final Form:", data);
        // data.profilePicture → File object
    };

    return (
        <div>
            <h1>Profile</h1>
            <form onSubmit={handleSubmit(onSubmit)}>
                <RHFInput name="name" label="Name" placeholder="Enter your name" control={control} />
                <RHFInput name="email" label="Email" placeholder="Enter your email" control={control} />
                <RHFInput name="password" label="Password" placeholder="Enter your password" control={control} />
                <RHFUpload name="profilePicture" label="Upload Profile Picture" control={control} />

                <button type="submit">Update</button>
            </form>
        </div>
    )
}

export default Profile;
