import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import appsRouter from "./services/apps/routes.js";
import reviewsRouter from "./services/reviews/routes.js";
import { syncAllApps } from "./services/ios/iosReviewSyncService.js";
import { getEnvVar } from "./utils/env.js";
import { startPolling } from "./utils/polling.js";

dotenv.config();

const app = express();
const port = Number(getEnvVar("PORT", "3001"));

app.use(
  cors({
    origin: ["http://localhost:5173"],
  })
);
app.use(express.json());

app.get("/", (_req, res) => {
  res.status(200).send("Runway API OK");
});

app.use("/api", appsRouter);
app.use("/api", reviewsRouter);

app.listen(port, () => {
  console.log(`Server started on port ${port}`);
  startPolling(syncAllApps);
});
