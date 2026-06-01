import { RECENT_REVIEWS_WINDOW_HOURS } from "../constants/reviewWindow.js";
import type { Review } from "../interfaces/review.js";

export function getRecentReviewsCutoff(
  hours: number = RECENT_REVIEWS_WINDOW_HOURS,
  now: Date = new Date()
): Date {
  return new Date(now.getTime() - hours * 60 * 60 * 1000);
}

export function filterReviewsWithinWindow(
  reviews: Review[],
  hours: number = RECENT_REVIEWS_WINDOW_HOURS,
  now: Date = new Date()
): Review[] {
  const cutoff = getRecentReviewsCutoff(hours, now).getTime();

  return reviews.filter(
    (review) => new Date(review.submittedAt).getTime() >= cutoff
  );
}
