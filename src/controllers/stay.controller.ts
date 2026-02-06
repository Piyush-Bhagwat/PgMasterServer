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
import { StayService } from "../services/stay.service.js";

export const StayController = {
    create: asyncHandler(async (req: Request, res: Response) => {
        let {
            userId,
            roomType,
            joinDate,
            monthlyRent,
            securityDeposit,
            bedId,
        } = req.body;

        if (!roomType && !bedId) {
            throw new ApiError(400, "Either roomType or BedId is required");
        }

        if (bedId && !monthlyRent) {
            throw new ApiError(400, "Monthly rent is required");
        }

        let { selectedRoomType, user, bed } = await StayService.validate({
            userId,
            pgId: req.user.pgId,
            roomType,
            bedId,
        });

        if (roomType && selectedRoomType) {
            bed = await StayService.findAvaliableBed(selectedRoomType);
        }
        bedId = bed._id;
        try {
            const stay = await StayModel.create({
                userId,
                pgId: req.user.pgId,
                bedId,
                joinDate,
                status: "ACTIVE",
                monthlyRent: monthlyRent ?? selectedRoomType.baseRent,
                securityDeposit,
            });
            const stayRes = await StayResponse.autoPopulate(stay);
            console.log(
                `stay created for room: ${stayRes.room?.number} on ${stayRes.room?.floor} floor | bed: ${stayRes.bed.number} for user ${user.name}`,
            );

            return res
                .status(201)
                .json(new ApiResponse(201, { stay: stayRes }, "Stay created"));
        } catch (err: any) {
            if (err.code === 11000) {
                throw new ApiError(
                    409,
                    "Bed was just occupied, try another bed",
                );
            }
            throw err;
        }
    }),
};
