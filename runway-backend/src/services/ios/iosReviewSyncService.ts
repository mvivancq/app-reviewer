import * as appRepository from "../../database/appRepository.js";
import * as reviewRepository from "../../database/reviewRepository.js";
import type { StoredApp } from "../../interfaces/app.js";
import { fetchReviews } from "./appleReviewsClient.js";
import { mapToInternalReviews } from "./appleReviewsMapper.js";

export async function syncIosReviews(app: StoredApp): Promise<void> {
  console.log(`[SYNC] Syncing iOS reviews for app ${app.id}`);
  const feed = await fetchReviews(app.sourceUrl);
  const reviews = mapToInternalReviews(feed, app.id);
  await reviewRepository.upsertReviews(app, reviews);
  console.log(`[SYNC] Synced ${reviews.length} reviews for app ${app.id}`);
}

export async function syncAllApps(): Promise<void> {
  const apps = await appRepository.getApps();

  for (const app of apps) {
    await syncIosReviews(app);
  }
}
