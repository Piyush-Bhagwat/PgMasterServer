import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { RoomController } from "../controllers/room.controller.js";

const roomRouter = Router();

roomRouter.post("/", authMiddleware, RoomController.create);

export { roomRouter };
