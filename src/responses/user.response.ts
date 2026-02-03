import mongoose from "mongoose";
import { UserDocument } from "../models/user.model.js";
import { PGDocument } from "../models/pg.model.js";

export const UserResponse = {
    formatSingle(user: any) {
        return {
            id: user._id,
            pg: {
                id: user.pgId._id,
                name: user.pgId.name,
                code: user.pgId.code,
            },
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            isActive: user.isActive,
            deletedAt: user.deletedAt,
            meta: {
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
            },
        };
    },

    async autoPopulate(user: mongoose.Document) {
        await user.populate([{ path: "pgId", select: "name code" }]);
        return this.formatSingle(user);
    },
};
