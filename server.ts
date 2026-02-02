import express from "express";
import { connectDb } from "./src/configs/mongo.config.js";
import { errorHandler } from "./src/middlewares/errorHandler.middleware.js";
import cors from "cors";
import router from "./src/routes/index.js";

const app = express();
app.use(express.json());
app.use(express.urlencoded());
app.use(cors());

app.get("/", (req, res) => {
    res.status(200).json({ message: "runnning ok" });
});

app.use("/api", router);

app.use(errorHandler);

app.listen(4000, async () => {
    console.log("Starting server...");
    console.log("connecting Db...");
    await connectDb();
    console.log("Server live on http://localhost:4000");
});

export default app;
