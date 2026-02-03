import { NextFunction, Request, Response } from "express";
import { asyncHandler } from "../utils/apiError.util.js";
import { PGModel } from "../models/pg.model.js";
import { ApiResponse } from "../utils/response.util.js";

export const getPgByIdController = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const id: string = req.params.id as string;

        const pg = await PGModel.findById(id);
        return res.status(200).json(new ApiResponse(200, { pg }, "PG Fetched"));
    },
);

export const updatePgController = asyncHandler(
    async (req: Request, res: Response) => {
        const pgFields = ["name", "address", "mapURL"];
        const pgConfigFields = [
            "noticePeriodDays",
            "lateFeePerDay",
            "rentDueDay",
            "currency",
            "gracePeriodDays",
        ];

        const pgUpdates = {};
        Object.keys(req.body).map((key) => {
            if (pgFields.includes(key)) {
                pgUpdates[key] = req.body[key];
            }
        });

        const pgConfigUpdates = {};
        Object.keys(req.body).map((key) => {
            if (pgConfigFields.includes(key)) {
                pgConfigUpdates[key] = req.body[key];
            }
        });
    },
);
