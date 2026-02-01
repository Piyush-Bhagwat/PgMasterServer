import { connect } from "mongoose";
import { config } from "dotenv";
import { ApiError } from "../utils/apiError.util";

config();

const MONGO_URI = process.env.MONGO_URI as string;

if (!MONGO_URI) {
    throw new ApiError(
        500,
        "MONGO_URI is not defined in environment variables",
    );
}

export async function connectDb() {
    try {
        await connect(MONGO_URI);
        console.log("DB connected");
    } catch (err) {
        throw new ApiError(500, "Cant connect to DB");
    }
}
