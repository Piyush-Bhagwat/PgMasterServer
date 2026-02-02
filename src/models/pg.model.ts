import { Schema, model, Types } from "mongoose";
import { ApiError } from "../utils/apiError.util.js";

export interface PGDocument {
    _id: Types.ObjectId;
    name: string;
    code: string;
    address: string;
    mapUrl: string;
    ownerId: Types.ObjectId;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
}

const pgSchema = new Schema<PGDocument>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        code: {
            type: String,
            required: true,
            unique: true,
            index: true,
            trim: true,
        },

        address: {
            type: String,
            required: true,
            trim: true,
        },

        mapUrl: {
            type: String,
            trim: true,
        },

        ownerId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            index: true,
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
        timestamps: true, // createdAt & updatedAt
        versionKey: false,
    },
);

// 🔒 Prevent hard delete by mistake
pgSchema.pre("deleteOne", { document: true, query: false }, function () {
    throw new ApiError(500, "Hard delete not allowed. Use soft delete.");
});

export const PGModel = model<PGDocument>("PG", pgSchema);
