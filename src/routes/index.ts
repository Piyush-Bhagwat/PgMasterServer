import { Router } from "express";
import authRouter from "./auth.route.js";
import { pgRouter } from "./pg.route.js";
import { roomTypeRouter } from "./roomType.route.js";

const router = Router();

router.use("/auth", authRouter);
router.use("/pg", pgRouter);

router.use("/room-type", roomTypeRouter);

export default router;
