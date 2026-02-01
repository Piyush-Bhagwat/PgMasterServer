import { NextFunction, Request, Response } from "express";

export class ApiError extends Error {
    statusCode: number;
    isOperational: boolean;

    constructor(
        statusCode: number,
        message: string,
        isOperational: boolean = true,
    ) {
        super(message);

        this.statusCode = statusCode;
        this.isOperational = isOperational;

        // Fix prototype chain (important in TS)
        Object.setPrototypeOf(this, new.target.prototype);

        Error.captureStackTrace(this);
    }
}

type AsyncController = (
    req: Request,
    res: Response,
    next: NextFunction,
) => Promise<any>;

export function asyncHandler(requestHandler: AsyncController) {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(requestHandler(req, res, next)).catch(next);
    };
}
