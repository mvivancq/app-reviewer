import type { Review } from "../../../src/interfaces/review.js";
import { filterReviews } from "../../../src/utils/reviewFilters.js";

const baseReviews: Review[] = [
  {
    id: "1",
    appId: "595068606",
    platform: "ios",
    content: "Great",
    author: "John Doe",
    score: 5,
    submittedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    fetchedAt: new Date().toISOString(),
  },
  {
    id: "2",
    appId: "595068606",
    platform: "ios",
    content: "Bad",
    author: "Jane Smith",
    score: 1,
    submittedAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    fetchedAt: new Date().toISOString(),
  },
];

describe("reviewFilters", () => {
  it("filters by username case-insensitively", () => {
    const result = filterReviews(baseReviews, { username: "john" });
    expect(result).toHaveLength(1);
    expect(result[0].author).toBe("John Doe");
  });

  it("filters by reviewId exactly", () => {
    const result = filterReviews(baseReviews, { reviewId: "2" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("2");
  });

  it("filters by score exactly", () => {
    const result = filterReviews(baseReviews, { score: 5 });
    expect(result).toHaveLength(1);
    expect(result[0].score).toBe(5);
  });

  it("returns all reviews when no filters are provided", () => {
    const result = filterReviews(baseReviews, {});
    expect(result).toHaveLength(2);
  });

  it("sorts newest first", () => {
    const result = filterReviews(
      [
        { ...baseReviews[1], submittedAt: "2026-05-20T00:00:00.000Z" },
        { ...baseReviews[0], submittedAt: "2026-05-26T00:00:00.000Z" },
      ],
      {}
    );
    expect(result[0].submittedAt).toBe("2026-05-26T00:00:00.000Z");
  });
});
