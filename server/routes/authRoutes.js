import express from "express";
import AuthController from "../controllers/authController.js";
import authMiddleware from "../middlewares/authMiddleware.js"
import { uploadImage } from "../middlewares/uploadImage.js";

const router = express.Router();

router.post("/register", AuthController.register);
router.post("/login", AuthController.login);
router.post("/logout", authMiddleware, AuthController.logout);
router.get("/me", authMiddleware, AuthController.me);
router.put("/profile", authMiddleware, uploadImage.single('profilePicture'), AuthController.updateProfile);

export default router;