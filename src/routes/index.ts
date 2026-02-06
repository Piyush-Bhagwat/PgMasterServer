import { Router } from "express";
import authRouter from "./auth.route.js";
import { pgRouter } from "./pg.route.js";
import { roomTypeRouter } from "./roomType.route.js";
import { roomRouter } from "./room.route.js";
import { tenantRouter } from "./tenant.route.js";
import { stayRouter } from "./stay.route.js";

const router = Router();

router.use("/auth", authRouter);
router.use("/pg", pgRouter);

router.use("/room-type", roomTypeRouter);
router.use("/room", roomRouter);

router.use("/tenant", tenantRouter);
router.use("/stay", stayRouter);

export default router;
