import { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/apiError.util.js";
import jwt from "jsonwebtoken";
import { config } from "dotenv";
import { UserModel } from "../models/user.model.js";
import { IjwtPayload } from "../types/types.js";
config();

export const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const authorization = req.headers["authorization"];
        if (!authorization.startsWith("Bearer")) {
            throw new ApiError(401, "Invalid Token");
        }

        const token = authorization.split(" ")[1];
        if (!token || token === "") {
            throw new ApiError(401, "Invalid Token");
        }

        const payload = jwt.verify(
            token,
            process.env.JWT_SECRET,
        ) as IjwtPayload;

        if (!payload) {
            throw new ApiError(401, "Invalid Token");
        }

        const user = await UserModel.findById(payload.id);

        if (!user) {
            throw new ApiError(401, "Invalid Token");
        }

        req.user = payload;
        next();
    } catch (er) {
        console.log(`Error in auth middleware`);
        next(new ApiError(401, er.message ?? "Error in auth middleware"));
    }
};
