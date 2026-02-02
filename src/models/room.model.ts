import { Schema, model, Types } from "mongoose";
import { ApiError } from "../utils/apiError.util.js";

export interface RoomDocument {
    _id: Types.ObjectId;
    pgId: Types.ObjectId;
    roomNumber: string;
    roomTypeId: Types.ObjectId;
    totalBeds: number;
    floor?: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
}

const roomSchema = new Schema<RoomDocument>(
    {
        pgId: {
            type: Schema.Types.ObjectId,
            ref: "PG",
            required: true,
            index: true,
        },

        roomNumber: {
            type: String,
            required: true,
            trim: true,
        },

        roomTypeId: {
            type: Schema.Types.ObjectId,
            ref: "RoomType",
            required: true,
            index: true,
        },

        totalBeds: {
            type: Number,
            required: true,
            min: 1,
        },

        floor: {
            type: String,
            default: null,
            trim: true,
        },

        deletedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

// 🔒 Unique room number per PG (ignoring soft-deleted rooms)
roomSchema.index(
    { pgId: 1, roomNumber: 1 },
    {
        unique: true,
        partialFilterExpression: { deletedAt: null },
    },
);

// 🔒 Prevent hard delete
roomSchema.pre("deleteOne", { document: true, query: false }, function () {
    throw new ApiError(500, "Hard delete not allowed. Use soft delete.");
});

export const RoomModel = model<RoomDocument>("Room", roomSchema);
