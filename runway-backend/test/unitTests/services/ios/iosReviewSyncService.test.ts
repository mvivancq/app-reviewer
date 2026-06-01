import { jest } from "@jest/globals";
import type { StoredApp } from "../../../../src/interfaces/app.js";

const mockFetchReviews = jest.fn();
const mockUpsertReviews = jest.fn();

describe("iosReviewSyncService", () => {
  const app: StoredApp = {
    id: "595068606",
    name: "Example App",
    platform: "ios",
    sourceUrl: "https://itunes.apple.com/us/rss/customerreviews/id=595068606/sortBy=mostRecent/page=1/json",
  };

  beforeEach(async () => {
    jest.resetModules();
    mockFetchReviews.mockReset();
    mockUpsertReviews.mockReset();

    jest.unstable_mockModule("../../../../src/services/ios/appleReviewsClient.js", () => ({
      fetchReviews: mockFetchReviews,
    }));

    jest.unstable_mockModule("../../../../src/database/reviewRepository.js", () => ({
      upsertReviews: mockUpsertReviews,
    }));
  });

  it("fetches, maps and upserts reviews for an app", async () => {
    mockFetchReviews.mockResolvedValue({
      feed: {
        entry: {
          id: { label: "1" },
          content: { label: "Nice" },
          author: { name: { label: "Alice" } },
          "im:rating": { label: "5" },
          updated: { label: "2026-05-26T12:00:00-07:00" },
        },
      },
    });
    mockUpsertReviews.mockResolvedValue({});

    const { syncIosReviews } = await import(
      "../../../../src/services/ios/iosReviewSyncService.js"
    );

    await syncIosReviews(app);

    expect(mockFetchReviews).toHaveBeenCalledWith(app.sourceUrl);
    expect(mockUpsertReviews).toHaveBeenCalledWith(
      app,
      expect.arrayContaining([
        expect.objectContaining({
          id: "1",
          appId: app.id,
          platform: "ios",
          author: "Alice",
        }),
      ])
    );
  });
});
