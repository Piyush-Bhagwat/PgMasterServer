import { Request, Response } from "express";
import { ApiError, asyncHandler } from "../utils/apiError.util.js";
import { sluggify } from "../utils/generators.util.js";
import { RoomTypeModel } from "../models/roomType.model.js";
import { RoomModel } from "../models/room.model.js";
import { ApiResponse } from "../utils/response.util.js";
import mongoose from "mongoose";
import { BedModel } from "../models/bed.model.js";

export const RoomController = {
    create: asyncHandler(async (req: Request, res: Response) => {
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            const { roomNumber, totalBeds, floor } = req.body;

            const typeName: string = sluggify(
                String(req.body.roomType),
            ).toUpperCase();

            const roomType = await RoomTypeModel.findOne({
                name: typeName,
            }).session(session);

            if (!roomType) {
                throw new ApiError(404, "Room Type not found");
            }

            const [room] = await RoomModel.create(
                [
                    {
                        roomNumber,
                        roomTypeId: roomType._id,
                        floor,
                        totalBeds,
                        pgId: req.user?.pgId,
                    },
                ],
                { session },
            );
            let bedsData = Array.from({ length: totalBeds }, (_, i) => ({
                roomId: room._id,
                bedNumber: i + 1,
            }));

            const beds = await BedModel.insertMany(bedsData, { session });

            await session.commitTransaction();

            console.log(
                `room ${roomNumber} created under room type ${roomType.name}`,
            );
            return res
                .status(201)
                .json(new ApiResponse(201, { room, beds }, "Room Created"));
        } catch (er: any) {
            if (session.inTransaction()) {
                await session.abortTransaction();
            }
            if (er.code === 11000) {
                throw new ApiError(409, "Room number already exist");
            }
            throw er;
        } finally {
            await session.endSession();
        }
    }),
};
