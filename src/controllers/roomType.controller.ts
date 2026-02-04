import { Request, Response } from "express";
import { asyncHandler } from "../utils/apiError.util.js";
import { RoomTypeDocument, RoomTypeModel } from "../models/roomType.model.js";
import { ApiResponse } from "../utils/response.util.js";
import { sluggify } from "../utils/generators.util.js";

export const createRoomTypeController = asyncHandler(
    async (req: Request, res: Response) => {
        const { baseRent, description } = req.body;

        const sluggishName = sluggify(req.body.name);

        const name = sluggishName.toUpperCase();

        const roomType: RoomTypeDocument = await RoomTypeModel.create({
            name,
            baseRent,
            description,
            pgId: req.user?.pgId,
        });

        console.log(`roomType: ${name} created`);

        return res
            .status(201)
            .json(new ApiResponse(201, { roomType }, "RoomType Created"));
    },
);
