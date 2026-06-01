import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { mapToInternalReviews } from "../../../../src/services/ios/appleReviewsMapper.js";
import type { AppleReviewsFeed } from "../../../../src/services/ios/appleReviewsClient.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.join(__dirname, "../../../fixtures/appleReviewsFeed.json");
const feed = JSON.parse(readFileSync(fixturePath, "utf-8")) as AppleReviewsFeed;

describe("appleReviewsMapper", () => {
  it("maps Apple RSS response to internal Review format", () => {
    const reviews = mapToInternalReviews(feed, "595068606");

    expect(reviews).toHaveLength(2);
    expect(reviews[0]).toMatchObject({
      id: "1234567890",
      appId: "595068606",
      platform: "ios",
      content: "Great app",
      author: "John Doe",
      score: 5,
      submittedAt: "2026-05-26T12:00:00-07:00",
    });
    expect(reviews[0].fetchedAt).toBeDefined();
  });

  it("handles a single entry object", () => {
    const singleEntryFeed: AppleReviewsFeed = {
      feed: {
        entry: {
          id: { label: "111" },
          content: { label: "Nice" },
          author: { name: { label: "Alice" } },
          "im:rating": { label: "4" },
          updated: { label: "2026-05-26T08:00:00-07:00" },
        },
      },
    };

    const reviews = mapToInternalReviews(singleEntryFeed, "595068606");
    expect(reviews).toHaveLength(1);
    expect(reviews[0].author).toBe("Alice");
  });
});
