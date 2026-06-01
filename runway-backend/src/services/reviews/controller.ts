import type { Request, Response } from "express";
import * as appRepository from "../../database/appRepository.js";
import * as reviewRepository from "../../database/reviewRepository.js";
import { filterReviews } from "../../utils/reviewFilters.js";
import { parseReviewQuery } from "./schema.js";

export async function getReviews(req: Request, res: Response): Promise<Response> {
  try {
    const { appId } = req.params;
    const app = await appRepository.getAppById(appId);

    if (!app) {
      return res.status(404).json({ error: "App not found" });
    }

    const reviews = await reviewRepository.loadReviews(app.id, app.platform);
    const filters = parseReviewQuery(req.query);
    const filtered = filterReviews(reviews, filters);

    return res.json(filtered);
  } catch (error) {
    console.error(`[API] Failed to get reviews: ${(error as Error).message}`);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}
