import { Schema, model, Types } from "mongoose";
import { ApiError } from "../utils/apiError.util.js";

export enum AuditAction {
    CREATE = "CREATE",
    UPDATE = "UPDATE",
    DELETE = "DELETE",
    APPROVE = "APPROVE",
    REJECT = "REJECT",
}

export interface AuditLogDocument {
    _id: Types.ObjectId;
    pgId: Types.ObjectId;
    actorId: Types.ObjectId;
    entity: string;
    entityId: Types.ObjectId;
    action: AuditAction;
    metadata?: Record<string, any>;
    ipAddress?: string;
    createdAt: Date;
}

const auditLogSchema = new Schema<AuditLogDocument>(
    {
        pgId: {
            type: Schema.Types.ObjectId,
            ref: "PG",
            required: true,
            index: true,
            immutable: true,
        },

        actorId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
            immutable: true,
        },

        entity: {
            type: String,
            required: true,
            immutable: true,
        },

        entityId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true,
            immutable: true,
        },

        action: {
            type: String,
            enum: Object.values(AuditAction),
            required: true,
            immutable: true,
        },

        metadata: {
            type: Schema.Types.Mixed,
            default: null,
        },

        ipAddress: {
            type: String,
            default: null,
        },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
        versionKey: false,
    },
);

// Disallow updates
auditLogSchema.pre("updateOne", function () {
    throw new ApiError(500, "AuditLog is immutable.");
});
auditLogSchema.pre("findOneAndUpdate", function () {
    throw new ApiError(500, "AuditLog is immutable.");
});

// Disallow deletes
auditLogSchema.pre("deleteOne", { document: true, query: false }, function () {
    throw new ApiError(500, "AuditLog cannot be deleted.");
});
auditLogSchema.pre("deleteMany", function () {
    throw new ApiError(500, "AuditLog cannot be deleted.");
});

export const AuditLogModel = model<AuditLogDocument>(
    "AuditLog",
    auditLogSchema,
);
