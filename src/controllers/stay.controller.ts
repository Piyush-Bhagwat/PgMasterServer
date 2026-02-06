import { Request, Response } from "express";
import { ApiError, asyncHandler } from "../utils/apiError.util.js";
import { UserModel } from "../models/user.model.js";
import { BedDocument, BedModel } from "../models/bed.model.js";
import { StayModel } from "../models/stay.model.js";
import { ApiResponse } from "../utils/response.util.js";
import { RoomTypeModel } from "../models/roomType.model.js";
import { sluggify } from "../utils/generators.util.js";
import { RoomModel } from "../models/room.model.js";
import { StayResponse } from "../responses/stay.response.js";

export const StayController = {
    create: asyncHandler(async (req: Request, res: Response) => {
        let { userId, roomType, joinDate, monthlyRent, securityDeposit } =
            req.body;

        const user = await UserModel.findById(userId);
        if (!user) {
            throw new ApiError(404, "User not found");
        }

        const activeTenantStay = await StayModel.findOne({
            userId: user._id,
            status: "ACTIVE",
        });

        if (activeTenantStay) {
            //one user -> one bed
            throw new ApiError(409, "Tenant is already assigned to a bed");
        }

        const roomTypeName = sluggify(String(roomType)).toUpperCase();

        const selectedRoomType = await RoomTypeModel.findOne({
            name: roomTypeName,
            pgId: req.user.pgId,
        }).lean();

        if (!selectedRoomType) {
            throw new ApiError(404, "Room type not found");
        }

        const occupiedBedIds = await StayModel.find({
            status: "ACTIVE",
        }).distinct("bedId");

        const availableBed: any = await BedModel.findOne({
            _id: { $nin: occupiedBedIds },
        })
            .populate({
                path: "roomId",
                select: "roomNumber floor",
                match: { roomTypeId: selectedRoomType._id },
            })
            .lean();

        if (!availableBed || !availableBed.roomId) {
            throw new ApiError(
                409,
                "No available bed found for this room type",
            );
        }

        console.log(
            `room: ${availableBed.roomId.roomNumber} on ${availableBed.roomId.floor} floor | bed: ${availableBed.bedNumber}`,
        );

        const stay = await StayModel.create({
            userId,
            bedId: availableBed._id,
            joinDate,
            status: "ACTIVE",
            monthlyRent: monthlyRent ?? selectedRoomType.baseRent,
            securityDeposit,
        });

        return res
            .status(201)
            .json(
                new ApiResponse(
                    201,
                    { stay: await StayResponse.autoPopulate(stay) },
                    "Stay created",
                ),
            );
    }),
};
