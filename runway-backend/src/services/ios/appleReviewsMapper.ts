import type { Review } from "../../interfaces/review.js";
import { nowISO } from "../../utils/date.js";
import type { AppleReviewEntry, AppleReviewsFeed } from "./appleReviewsClient.js";

function normalizeEntries(
  entry: AppleReviewEntry | AppleReviewEntry[] | undefined
): AppleReviewEntry[] {
  if (!entry) {
    return [];
  }
  return Array.isArray(entry) ? entry : [entry];
}

function mapEntryToReview(entry: AppleReviewEntry, appId: string): Review {
  const fetchedAt = nowISO();

  return {
    id: entry.id.label,
    appId,
    platform: "ios",
    content: entry.content.label,
    author: entry.author.name.label,
    score: Number(entry["im:rating"].label),
    submittedAt: entry.updated.label,
    fetchedAt,
  };
}

export function mapToInternalReviews(feed: AppleReviewsFeed, appId: string): Review[] {
  const entries = normalizeEntries(feed.feed.entry);
  return entries
    .filter((entry) => entry.id?.label && entry["im:rating"]?.label)
    .map((entry) => mapEntryToReview(entry, appId));
}
