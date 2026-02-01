import { Schema, model, Types } from "mongoose";
import { ApiError } from "../utils/apiError.util";

export enum UserRole {
    OWNER = "OWNER",
    MANAGER = "MANAGER",
    TENANT = "TENANT",
}

export interface UserDocument {
    _id: Types.ObjectId;
    pgId: Types.ObjectId;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    phone?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
}

const userSchema = new Schema<UserDocument>(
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

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },

        passwordHash: {
            type: String,
            required: true,
        },

        role: {
            type: String,
            enum: Object.values(UserRole),
            required: true,
        },

        phone: {
            type: String,
            default: null,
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

//
// 🔒 Composite unique index
// Same email can exist in different PGs, but not inside same PG
//
userSchema.index(
    { pgId: 1, email: 1 },
    {
        unique: true,
        partialFilterExpression: { deletedAt: null },
    },
);

// 🔒 Prevent hard delete
userSchema.pre("deleteOne", { document: true, query: false }, function () {
    throw new ApiError(500, "Hard delete not allowed. Use soft delete.");
});

export const UserModel = model<UserDocument>("User", userSchema);
