import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/apiError.util.ts";

export function errorHandler(
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction,
) {
    // Known, expected errors
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
    }

    // Unknown / programmer errors
    console.error("UNHANDLED ERROR:", err);

    return res.status(500).json({
        success: false,
        message: "Internal Server Error",
    });
}
