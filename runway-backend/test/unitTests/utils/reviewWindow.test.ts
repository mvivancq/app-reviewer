import { RECENT_REVIEWS_WINDOW_HOURS } from "../../../src/constants/reviewWindow.js";
import type { Review } from "../../../src/interfaces/review.js";
import {
  filterReviewsWithinWindow,
  getRecentReviewsCutoff,
} from "../../../src/utils/reviewWindow.js";

const now = new Date("2026-05-30T12:00:00.000Z");

const reviews: Review[] = [
  {
    id: "1",
    appId: "595068606",
    platform: "ios",
    content: "Recent",
    author: "Alice",
    score: 5,
    submittedAt: "2026-05-29T12:00:00.000Z",
    fetchedAt: now.toISOString(),
  },
  {
    id: "2",
    appId: "595068606",
    platform: "ios",
    content: "Too old",
    author: "Bob",
    score: 3,
    submittedAt: "2026-05-20T00:00:00.000Z",
    fetchedAt: now.toISOString(),
  },
];

describe("reviewWindow", () => {
  it("computes cutoff from the recent reviews window", () => {
    const cutoff = getRecentReviewsCutoff(RECENT_REVIEWS_WINDOW_HOURS, now);
    expect(cutoff.toISOString()).toBe("2026-05-28T12:00:00.000Z");
  });

  it("keeps only reviews within the window", () => {
    const result = filterReviewsWithinWindow(reviews, RECENT_REVIEWS_WINDOW_HOURS, now);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("1");
  });
});
