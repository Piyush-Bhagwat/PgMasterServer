import { Router } from "express";
import { getPgByIdController } from "../controllers/pg.controller";

const pgRouter = Router();

pgRouter.get("/", getPgByIdController);
