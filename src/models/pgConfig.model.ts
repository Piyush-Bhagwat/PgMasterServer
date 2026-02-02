import { Schema, model, Types } from "mongoose";
import { ApiError } from "../utils/apiError.util.js";

export interface PGConfigDocument {
    _id: Types.ObjectId;
    pgId: Types.ObjectId;
    noticePeriodDays: number;
    lateFeePerDay: number;
    rentDueDay: number;
    currency: string;
    gracePeriodDays: number;
    createdAt: Date;
    updatedAt: Date;
}

const pgConfigSchema = new Schema<PGConfigDocument>(
    {
        pgId: {
            type: Schema.Types.ObjectId,
            ref: "PG",
            required: true,
            unique: true, // one config per PG
            index: true,
        },

        noticePeriodDays: {
            type: Number,
            required: true,
            min: 0,
        },

        lateFeePerDay: {
            type: Number,
            required: true,
            min: 0,
        },

        rentDueDay: {
            type: Number,
            required: true,
            min: 1,
            max: 31,
            default: 1,
        },

        currency: {
            type: String,
            required: true,
            default: "INR",
            trim: true,
        },

        gracePeriodDays: {
            //Days before late fee kicks in (default: 0)
            type: Number,
            required: true,
            min: 0,
            default: 0,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

// Prevent hard delete
pgConfigSchema.pre("deleteOne", { document: true, query: false }, function () {
    throw new ApiError(500, "Hard delete not allowed. Use soft delete.");
});

export const PGConfigModel = model<PGConfigDocument>(
    "PGConfig",
    pgConfigSchema,
);
