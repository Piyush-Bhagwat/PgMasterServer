import { Request, Response } from "express";
import { ApiError, asyncHandler } from "../utils/apiError.util.js";
import { UserModel } from "../models/user.model.js";
import { ApiResponse } from "../utils/response.util.js";

export const signupController = asyncHandler(
    async (req: Request, res: Response) => {
        const { email, password, name } = req.body;

        const exisitingUser = await UserModel.findOne({ email });
        if (exisitingUser) {
            throw new ApiError(400, "User already exists");
        }

        const newUser = await UserModel.create({ email, password, name });

        res.status(201).json(
            new ApiResponse(
                201,
                {
                    userId: newUser._id,
                    email: newUser.email,
                    name: newUser.name,
                },
                "User Signed up",
            ),
        );
    },
);
