import { Schema, model, Types } from "mongoose";
import { ApiError } from "../utils/apiError.util.js";

export interface RoomTypeDocument {
    _id: Types.ObjectId;
    pgId: Types.ObjectId;
    name: string;
    baseRent: number;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
}

const roomTypeSchema = new Schema<RoomTypeDocument>(
    {
        pgId: {
            type: Schema.Types.ObjectId,
            ref: "PG",
            required: true,
            index: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        baseRent: {
            type: Number,
            required: true,
            min: 0,
        },

        description: {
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

// 🔒 Unique room type name per PG (ignoring soft-deleted ones)
roomTypeSchema.index(
    { pgId: 1, name: 1 },
    {
        unique: true,
        partialFilterExpression: { deletedAt: null },
    },
);

roomTypeSchema.pre("deleteOne", { document: true, query: false }, function () {
    throw new ApiError(500, "Hard delete not allowed. Use soft delete.");
});

export const RoomTypeModel = model<RoomTypeDocument>(
    "RoomType",
    roomTypeSchema,
);
