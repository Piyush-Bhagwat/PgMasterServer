import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { createRoomTypeController } from "../controllers/roomType.controller.js";

const roomTypeRouter = Router();

roomTypeRouter.post("/", authMiddleware, createRoomTypeController);

export { roomTypeRouter };
