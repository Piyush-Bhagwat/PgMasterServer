import { Request, Response } from "express";
import { ApiError, asyncHandler } from "../utils/apiError.util.js";
import { UserModel } from "../models/user.model.js";
import { ApiResponse } from "../utils/response.util.js";
import { generatePgCode } from "../utils/generators.util.js";
import { PGModel } from "../models/pg.model.js";
import mongoose from "mongoose";
import { PGConfigModel } from "../models/pgConfig.model.js";
import jwt, { SignOptions } from "jsonwebtoken";
import { config } from "dotenv";
import { UserResponse } from "../responses/user.response.js";
import { IjwtPayload } from "../types/types.js";
config();

export const signupController = asyncHandler(
    async (req: Request, res: Response) => {
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            const { pgName, pgAddress, ownerEmail, password, ownerName } =
                req.body;

            const exisitingUser = await UserModel.findOne({
                email: ownerEmail,
            }).session(session);
            if (exisitingUser) {
                throw new ApiError(400, "User already exists");
            }

            let pgCode = generatePgCode(pgName);
            while (await PGModel.exists({ code: pgCode }).session(session)) {
                pgCode = generatePgCode(pgName, true);
            }
            const [PG] = await PGModel.create(
                [
                    {
                        code: pgCode,
                        name: pgName,
                        address: pgAddress,
                    },
                ],
                { session },
            );

            const [newUser] = await UserModel.create(
                [
                    {
                        email: ownerEmail,
                        password,
                        name: ownerName,
                        pgId: PG._id,
                        role: "OWNER",
                    },
                ],
                { session },
            );
            PG.ownerId = newUser._id;
            PG.save({ session });

            // create default PG config
            await PGConfigModel.create(
                [
                    {
                        pgId: PG._id,
                        noticePeriodDays: 30,
                        lateFeePerDay: 50,
                        rentDueDay: 1,
                        gracePeriodDays: 3,
                        currency: "INR",
                    },
                ],
                { session },
            );

            await session.commitTransaction();

            res.status(201).json(
                new ApiResponse(
                    201,
                    {
                        user: newUser,
                        pg: PG,
                    },
                    "User Signed up",
                ),
            );
        } catch (er) {
            if (session.inTransaction()) {
                session.abortTransaction();
            }
            console.error("Error creating admin", er);
            throw er;
        } finally {
            await session.endSession();
        }
    },
);

export const loginController = asyncHandler(
    async (req: Request, res: Response) => {
        const { email, password } = req.body;

        const user = await UserModel.findOne({ email }).select("+password");
        if (!user) {
            throw new ApiError(404, "User Account not found");
        }
        const passwordIsCorrect = await user.comparePassword(password);
        if (!passwordIsCorrect) {
            throw new ApiError(403, "Wrong Creds");
        }
        // Object.del
        const payload: IjwtPayload = {
            id: user._id.toString(),
            pgId: user.pgId.toString(),
            role: user.role,
        };

        const expiresIn = process.env
            .JWT_EXPIRES_IN as SignOptions["expiresIn"];

        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn,
            algorithm: "HS256",
            issuer: "pg_master",
            audience: "pg_master_client",
        });

        console.log(`-> user: ${user.name} logged in`);
        const userObj = await UserResponse.autoPopulate(user);

        return res
            .status(200)
            .json(
                new ApiResponse(200, { token, user: userObj }, "User Loged In"),
            );
    },
);
