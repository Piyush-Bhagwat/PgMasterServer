import { NextFunction, Request, Response } from "express";
import { asyncHandler } from "../utils/apiError.util";
import { PGModel } from "../models/pg.model";
import { ApiResponse } from "../utils/response.util";

export const getPgByIdController = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const id: string = req.params.id as string;

        const pg = await PGModel.findById(id);
        return res.status(200).json(new ApiResponse(200, { pg }, "PG Fetched"));
    },
);
