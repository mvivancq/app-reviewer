import { getReviewFilePath } from "../constants/paths.js";
import type { StoredApp } from "../interfaces/app.js";
import type { Review, ReviewFile } from "../interfaces/review.js";
import type { Platform } from "../interfaces/platform.js";
import { nowISO } from "../utils/date.js";
import { filterReviewsWithinWindow } from "../utils/reviewWindow.js";
import { readJson, writeJson } from "./fileStorage.js";

function sortReviewsNewestFirst(reviews: Review[]): Review[] {
  return [...reviews].sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  );
}

function deduplicateReviews(reviews: Review[]): Review[] {
  const byId = new Map<string, Review>();
  for (const review of reviews) {
    byId.set(review.id, review);
  }
  return Array.from(byId.values());
}

export async function loadReviewFile(
  appId: string,
  platform: Platform
): Promise<ReviewFile | null> {
  const filePath = getReviewFilePath(appId, platform);
  return readJson<ReviewFile>(filePath);
}

export async function loadReviews(appId: string, platform: Platform): Promise<Review[]> {
  const file = await loadReviewFile(appId, platform);
  return file?.reviews ?? [];
}

export async function upsertReviews(app: StoredApp, newReviews: Review[]): Promise<ReviewFile> {
  const filePath = getReviewFilePath(app.id, app.platform);
  const existing = (await readJson<ReviewFile>(filePath)) ?? {
    appId: app.id,
    platform: app.platform,
    lastFetchedAt: nowISO(),
    reviews: [],
  };

  const merged = deduplicateReviews([...existing.reviews, ...newReviews]);
  const withinWindow = filterReviewsWithinWindow(merged);
  const sorted = sortReviewsNewestFirst(withinWindow);
  const lastFetchedAt = nowISO();

  const updated: ReviewFile = {
    appId: app.id,
    platform: app.platform,
    lastFetchedAt,
    reviews: sorted,
  };

  await writeJson(filePath, updated);
  return updated;
}
