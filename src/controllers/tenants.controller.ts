import { Request, Response } from "express";
import { ApiError, asyncHandler } from "../utils/apiError.util.js";
import { UserModel } from "../models/user.model.js";
import { ApiResponse } from "../utils/response.util.js";
import { UserResponse } from "../responses/user.response.js";

export const TenantController = {
    create: asyncHandler(async (req: Request, res: Response) => {
        const { name, email, password, phone } = req.body;

        const user = await UserModel.findOne({ $or: [{ email }, { phone }] });
        if (user) {
            throw new ApiError(409, "User already exist");
        }

        const newUser = await UserModel.create({
            name,
            pgId: req.user?.pgId,
            email,
            phone,
            password,
            role: "TENANT",
        });

        const userObj = await UserResponse.autoPopulate(newUser);

        console.log(`created tenant ${name}`);
        return res
            .status(201)
            .json(new ApiResponse(201, { user: userObj }, "Tenant added"));
    }),
};
