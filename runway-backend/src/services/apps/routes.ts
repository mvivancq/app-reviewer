import { Router } from "express";
import { createApp, listApps } from "./controller.js";
import { validateCreateApp } from "./schema.js";

const router = Router();

router.get("/apps", listApps);
router.post("/apps", validateCreateApp(), createApp);

export default router;
