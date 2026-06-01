import { Router } from "express";
import { getReviews } from "./controller.js";
import { validateGetReviews } from "./schema.js";

const router = Router();

router.get("/apps/:appId/reviews", validateGetReviews(), getReviews);

export default router;
