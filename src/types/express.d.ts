import { IjwtPayload } from "./types.ts";

declare global {
    namespace Express {
        interface Request {
            user?: IjwtPayload;
        }
    }
}
