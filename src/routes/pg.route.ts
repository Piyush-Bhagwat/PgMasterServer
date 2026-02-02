import { Router } from "express";
import { getPgByIdController } from "../controllers/pg.controller.js";

const pgRouter = Router();

pgRouter.get("/", getPgByIdController);
