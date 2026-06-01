import type { Request, Response } from "express";
import * as appRepository from "../../database/appRepository.js";
import type { AppListItem } from "../../interfaces/app.js";
import { syncIosReviews } from "../ios/iosReviewSyncService.js";

function toListItem(app: { id: string; name: string; platform: "ios" }): AppListItem {
  return { id: app.id, name: app.name, platform: app.platform };
}

export async function listApps(_req: Request, res: Response): Promise<Response> {
  try {
    const apps = await appRepository.getApps();
    const items: AppListItem[] = apps.map(toListItem);
    return res.json(items);
  } catch (error) {
    console.error(`[API] Failed to list apps: ${(error as Error).message}`);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}

export async function createApp(req: Request, res: Response): Promise<Response> {
  try {
    const { id, name } = req.body as { id: string; name: string };
    const existing = await appRepository.getAppById(id);

    if (existing) {
      return res.status(409).json({ error: `App ${id} already exists` });
    }

    const app = await appRepository.addApp({ id, name });
    await syncIosReviews(app);

    return res.status(201).json({
      app: toListItem(app),
      message: `App ${id} added and synced`,
    });
  } catch (error) {
    const message = (error as Error).message;

    if (message.includes("already exists")) {
      return res.status(409).json({ error: message });
    }

    console.error(`[API] Failed to create app: ${message}`);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}
