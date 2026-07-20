import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import User from "../models/User.js"
import generateUniqueConnectCode from "../utils/generateUniqueConnectCode.js";
import { uploadImageToCloudinary, deleteImageFromCloudinary } from "../utils/cloudinaryUpload.js";


class AuthController {
    static async register(req, res) {
        try {
            const { fullName, username, email, password } = req.body;

            if (!fullName || !username || !email || !password) {
                return res.status(400).json({ message: "All fields are required" });
            }

            if (password.length < 6) {
                return res.status(400).json({ message: "Password must be at lesat 6 characters long" });
            }

            const existingUser = await User.findOne({
                $or: [{ username }, { email }]
            });

            if (existingUser) {
                return res.status(400).json({ message: "User already exists with username or email" });
            }

            // hash password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            const user = new User({
                username,
                fullName,
                email,
                password: hashedPassword,
                connectCode: await generateUniqueConnectCode(),
            });

            await user.save();

            res.status(201).json({ success: true });


        } catch (error) {
            console.error("Registration error", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    static async login(req, res) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ message: "Invalid credentials" });
            }

            const user = await User.findOne({ email });

            if (!user) {
                return res.status(400).json({ message: "Invalid credentials" });
            }

            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                return res.status(400).json({ message: "Invalid credentials" });
            }

            const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
                expiresIn: '7d'
            })

            res.cookie("jwt", token, {
                maxAge: 7 * 24 * 60 * 60 * 1000,
                httpOnly: true,
                sameSite: 'strict',
                secure: process.env.NODE_ENV !== "development"
            })

            res.status(200).json({
                user: {
                    id: user.id,
                    username: user.username,
                    fullName: user.fullName,
                    email: user.email,
                    connectCode: user.connectCode,
                }
            })


        } catch (error) {
            console.error("Login error", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    static async me(req, res) {

        if (!req.user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        try {
            const user = await User.findById(req.user.id).select("-password");

            if (!user) {
                return res.status(400).json({ message: "User not found" });
            }

            res.status(200).json({
                user: {
                    id: user.id,
                    username: user.username,
                    fullName: user.fullName,
                    email: user.email,
                    connectCode: user.connectCode,
                    profilePicture: user.profilePicture,
                }
            })

        } catch (error) {
            console.error("Me error", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    static async logout(req, res) {
        res.cookie("jwt", "", { maxAge: 0 });
        res.json({ message: "Logged out successfully!" });
    }

    static async updateProfile(req, res) {
        try {
            const { fullName, username, email, password } = req.body;

            if (!fullName || !username || !email) {
                return res.status(400).json({ message: "All fields are required" });
            }

            const user = await User.findById(req.user.id);

            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }

            const existingUser = await User.findOne({
                $or: [{ username }, { email }],
                _id: { $ne: req.user.id }
            });

            if (existingUser) {
                return res.status(400).json({
                    message: existingUser.username === username
                        ? "Username already taken"
                        : "Email already taken"
                });
            }

            user.fullName = fullName;
            user.username = username;
            user.email = email;

            if (password && password.trim() !== "") {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(password, salt);
            }

            if (req.file) {
                try {
                    const uploadResult = await uploadImageToCloudinary(
                        req.file.buffer,
                        req.file.originalname
                    );

                    if (user.profilePicture && user.profilePicture.includes('cloudinary')) {
                        try {
                            // Extract public_id from the URL
                            const urlParts = user.profilePicture.split('/');
                            const publicIdWithExt = urlParts.slice(-2).join('/');
                            const publicId = publicIdWithExt.split('.')[0];
                            await deleteImageFromCloudinary(publicId);
                        } catch (deleteError) {
                            console.error("Error deleting old profile picture:", deleteError);
                            // Continue even if deletion fails
                        }
                    }

                    user.profilePicture = uploadResult.url;
                } catch (uploadError) {
                    console.error("Profile picture upload error:", uploadError);
                    return res.status(500).json({ message: "Failed to upload profile picture" });
                }
            }

            await user.save();

            res.status(200).json({
                success: true,
                user: {
                    id: user.id,
                    username: user.username,
                    fullName: user.fullName,
                    email: user.email,
                    connectCode: user.connectCode,
                    profilePicture: user.profilePicture,
                }
            })

        } catch (error) {
            console.error("Update profile error", error);

            // Handle mongoose validation errors
            if (error.name === 'ValidationError') {
                return res.status(400).json({ message: error.message });
            }

            res.status(500).json({ message: "Internal server error" });
        }
    }
}

export default AuthController;