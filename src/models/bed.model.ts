import { Schema, model, Types } from "mongoose";
import { ApiError } from "../utils/apiError.util.js";

export interface BedDocument {
    _id: Types.ObjectId;
    roomId: Types.ObjectId;
    bedNumber: string;
    isActive?: boolean;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
}

const bedSchema = new Schema<BedDocument>(
    {
        roomId: {
            type: Schema.Types.ObjectId,
            ref: "Room",
            required: true,
            index: true,
        },

        bedNumber: {
            type: String,
            required: true,
            trim: true,
        },

        isActive: {
            type: Boolean,
            default: true,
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

// Unique bed number per room (ignoring soft-deleted beds)
bedSchema.index(
    { roomId: 1, bedNumber: 1 },
    {
        unique: true,
        partialFilterExpression: { deletedAt: null },
    },
);

// Prevent hard delete
bedSchema.pre("deleteOne", { document: true, query: false }, function () {
    throw new ApiError(500, "Hard delete not allowed. Use soft delete.");
});

export const BedModel = model<BedDocument>("Bed", bedSchema);
