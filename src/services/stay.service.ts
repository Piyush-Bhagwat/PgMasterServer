import mongoose from "mongoose";
import { BedDocument, BedModel } from "../models/bed.model.js";
import { RoomTypeDocument, RoomTypeModel } from "../models/roomType.model.js";
import { StayModel } from "../models/stay.model.js";
import { UserModel } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.util.js";
import { sluggify } from "../utils/generators.util.js";
import { ApiResponse } from "../utils/response.util.js";

export const StayService = {
    async validate({ userId, pgId, roomType, bedId }) {
        const user = await UserModel.findById(userId);
        if (!user) {
            throw new ApiError(404, "User not found");
        }

        const activeTenantStay = await StayModel.findOne({
            userId: user._id,
            pgId,
            status: "ACTIVE",
        });

        if (activeTenantStay) {
            //one user -> one bed
            throw new ApiError(409, "Tenant is already assigned to a bed");
        }

        let selectedRoomType: any = null;
        if (roomType) {
            const roomTypeName = sluggify(String(roomType)).toUpperCase();

            selectedRoomType = await RoomTypeModel.findOne({
                name: roomTypeName,
                pgId: pgId,
            }).lean();

            if (!selectedRoomType) {
                throw new ApiError(404, "Room type not found");
            }
        }

        let bed: any = null;
        if (bedId) {
            if (!mongoose.isValidObjectId(bedId)) {
                throw new ApiError(400, "Invalid bed Id provided");
            }
            const activeBedStay = await StayModel.findOne({
                bedId,
                status: "ACTIVE",
            });

            if (activeBedStay) {
                throw new ApiError(409, "Bed already occupied");
            }

            bed = await BedModel.findById(bedId).populate("roomId");
            if (!bed || !bed.isActive) {
                throw new ApiError(404, "Bed not found");
            }

            if (bed.roomId.pgId.toString() !== pgId.toString()) {
                throw new ApiError(403, "Bed belongs to diffrent PG");
            }
        }

        return {
            selectedRoomType,
            user,
            bed,
        };
    },
    async findAvaliableBed(
        roomTypeDocument: RoomTypeDocument,
    ): Promise<BedDocument> {
        const occupiedBedIds = await StayModel.find({
            status: "ACTIVE",
            pgId: roomTypeDocument.pgId,
        }).distinct("bedId");

        const availableBed: any = await BedModel.findOne({
            _id: { $nin: occupiedBedIds },
            isActive: true,
        })
            .populate({
                path: "roomId",
                select: "roomNumber floor",
                match: { roomTypeId: roomTypeDocument._id },
            })
            .lean();

        if (!availableBed || !availableBed.roomId) {
            throw new ApiError(
                409,
                "No available bed found for this room type",
            );
        }

        return availableBed;
    },
};
