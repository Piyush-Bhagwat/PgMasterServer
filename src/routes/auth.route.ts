import { Router } from "express";
import { signupController } from "../controllers/signup.controller.js";

const authRouter = Router();

authRouter.post("/signup", signupController);

export default authRouter;
