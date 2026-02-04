import { NextFunction, Request, Response } from "express";
import { ApiError, asyncHandler } from "../utils/apiError.util.js";
import { PGDocument, PGModel } from "../models/pg.model.js";
import { ApiResponse } from "../utils/response.util.js";
import { PGConfigDocument, PGConfigModel } from "../models/pgConfig.model.js";
import mongoose from "mongoose";

export const getPgByIdController = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const id: string = req.params.id as string;

        const pg = await PGModel.findById(id);
        return res.status(200).json(new ApiResponse(200, { pg }, "PG Fetched"));
    },
);

export const updatePgController = asyncHandler(
    async (req: Request, res: Response) => {
        const session = await mongoose.startSession();
        session.startTransaction();
        try {
            const pgId = req.user?.pgId;
            const PG = await PGModel.findById(pgId).session(session);
            if (!PG) {
                throw new ApiError(404, "PG not found");
            }
            const pgConfig = await PGConfigModel.findOne({ pgId }).session(
                session,
            );

            const pgFields = ["name", "address", "mapUrl"];
            const pgConfigFields = [
                "noticePeriodDays",
                "lateFeePerDay",
                "rentDueDay",
                "currency",
                "gracePeriodDays",
            ];

            const pgUpdates: Partial<PGDocument> = {};
            pgFields.forEach((field) => {
                if (req.body[field] !== undefined) {
                    pgUpdates[field] = req.body[field];
                }
            });

            PG.set(pgUpdates);
            await PG.save({ session });

            const pgConfigUpdates: Partial<PGConfigDocument> = {};
            pgConfigFields.forEach((field) => {
                if (req.body[field] !== undefined) {
                    pgConfigUpdates[field] = req.body[field];
                }
            });

            pgConfig.set(pgConfigUpdates);
            await pgConfig.save({ session });

            await session.commitTransaction();
            return res
                .status(200)
                .json(new ApiResponse(200, { pg: PG, pgConfig }, "PG Updated"));
        } catch (er) {
            if (session.inTransaction()) {
                await session.abortTransaction();
            }
            throw er;
        } finally {
            await session.endSession();
        }
    },
);
