import { Schema, model, Types } from "mongoose";
import { ApiError } from "../utils/apiError.util.js";

export enum StayStatus {
    ACTIVE = "ACTIVE",
    LEFT = "LEFT",
}

export interface StayDocument {
    _id: Types.ObjectId;
    pgId: Types.ObjectId;
    userId: Types.ObjectId;
    bedId: Types.ObjectId;
    joinDate: Date;
    expectedLeaveDate?: Date | null;
    leftAt?: Date | null;
    status: StayStatus;
    monthlyRent: number;
    securityDeposit: number;
    depositRefunded: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const staySchema = new Schema<StayDocument>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        pgId: {
            type: Schema.Types.ObjectId,
            ref: "PG",
            required: true,
            index: true,
        },
        bedId: {
            type: Schema.Types.ObjectId,
            ref: "Bed",
            required: true,
            index: true,
        },

        joinDate: {
            type: Date,
            required: true,
        },

        expectedLeaveDate: {
            type: Date,
            default: null,
        },

        leftAt: {
            type: Date,
            default: null,
        },

        status: {
            type: String,
            enum: Object.values(StayStatus),
            required: true,
        },

        monthlyRent: {
            type: Number,
            required: true,
            min: 0,
        },

        securityDeposit: {
            type: Number,
            required: true,
            min: 0,
        },

        depositRefunded: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

// Only one ACTIVE stay per bed at a time
staySchema.index(
    { bedId: 1 },
    {
        unique: true,
        partialFilterExpression: { status: "ACTIVE" },
    },
);

// Prevent hard delete
staySchema.pre("deleteOne", { document: true, query: false }, function () {
    throw new ApiError(500, "Hard delete not allowed. Use soft delete.");
});

export const StayModel = model<StayDocument>("Stay", staySchema);
