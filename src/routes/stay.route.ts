import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { StayController } from "../controllers/stay.controller.js";

const stayRouter = Router();

stayRouter.post("/", authMiddleware, StayController.create);

export { stayRouter };
