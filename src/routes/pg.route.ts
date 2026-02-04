import { Router } from "express";
import {
    getPgByIdController,
    updatePgController,
} from "../controllers/pg.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const pgRouter = Router();

pgRouter.get("/", authMiddleware, getPgByIdController);

pgRouter.patch("/", authMiddleware, updatePgController);

export { pgRouter };
