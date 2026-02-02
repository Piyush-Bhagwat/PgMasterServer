import { Request, Response } from "express";
import { ApiError, asyncHandler } from "../utils/apiError.util.js";
import { UserModel } from "../models/user.model.js";
import { ApiResponse } from "../utils/response.util.js";
import { generatePgCode } from "../utils/generators.util.js";
import { PGModel } from "../models/pg.model.js";
import mongoose from "mongoose";
import { PGConfigModel } from "../models/pgConfig.model.js";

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
                        PG,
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
