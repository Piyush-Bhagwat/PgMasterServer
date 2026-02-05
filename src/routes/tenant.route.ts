import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { TenantController } from "../controllers/tenants.controller.js";

const tenantRouter = Router();

tenantRouter.post("/", authMiddleware, TenantController.create);

export { tenantRouter };
