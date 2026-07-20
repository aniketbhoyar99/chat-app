import express from "express";
import {
  saveCallHistory,
  updateCallHistory,
  getCallHistory,
} from "../controllers/callHistoryController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, saveCallHistory);
router.patch("/:callHistoryId", authMiddleware, updateCallHistory);
router.get("/", authMiddleware, getCallHistory);

export default router;

