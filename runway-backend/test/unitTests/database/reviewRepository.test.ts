import { jest } from "@jest/globals";
import fs from "fs/promises";
import os from "os";
import path from "path";

describe("reviewRepository", () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "runway-reviews-"));
    process.env.STORAGE_PATH = tempDir;
    jest.resetModules();
  });

  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
    delete process.env.STORAGE_PATH;
  });

  it("merges reviews without duplicates and sorts newest first", async () => {
    const { upsertReviews, loadReviews } = await import(
      "../../../src/database/reviewRepository.js"
    );

    const app = {
      id: "595068606",
      name: "Example",
      platform: "ios" as const,
      sourceUrl: "https://example.com",
    };

    const recentSubmittedAt = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const newerSubmittedAt = new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString();

    await upsertReviews(app, [
      {
        id: "a",
        appId: app.id,
        platform: "ios",
        content: "Old",
        author: "User",
        score: 3,
        submittedAt: recentSubmittedAt,
        fetchedAt: new Date().toISOString(),
      },
    ]);

    await upsertReviews(app, [
      {
        id: "a",
        appId: app.id,
        platform: "ios",
        content: "Updated",
        author: "User",
        score: 4,
        submittedAt: recentSubmittedAt,
        fetchedAt: new Date().toISOString(),
      },
      {
        id: "b",
        appId: app.id,
        platform: "ios",
        content: "Newer",
        author: "User",
        score: 5,
        submittedAt: newerSubmittedAt,
        fetchedAt: new Date().toISOString(),
      },
    ]);

    const reviews = await loadReviews(app.id, "ios");
    expect(reviews).toHaveLength(2);
    expect(reviews[0].id).toBe("b");
    expect(reviews.find((r) => r.id === "a")?.content).toBe("Updated");
  });

  it("persists and reloads data from file", async () => {
    const repo = await import("../../../src/database/reviewRepository.js");
    const app = {
      id: "447188370",
      name: "Second",
      platform: "ios" as const,
      sourceUrl: "https://example.com",
    };

    await repo.upsertReviews(app, [
      {
        id: "x",
        appId: app.id,
        platform: "ios",
        content: "Persisted",
        author: "Tester",
        score: 5,
        submittedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        fetchedAt: new Date().toISOString(),
      },
    ]);

    jest.resetModules();
    process.env.STORAGE_PATH = tempDir;
    const reloaded = await import("../../../src/database/reviewRepository.js");
    const reviews = await reloaded.loadReviews(app.id, "ios");

    expect(reviews).toHaveLength(1);
    expect(reviews[0].content).toBe("Persisted");
  });

  it("drops reviews outside the recent window on upsert", async () => {
    const { upsertReviews, loadReviews } = await import(
      "../../../src/database/reviewRepository.js"
    );

    const app = {
      id: "595068606",
      name: "Example",
      platform: "ios" as const,
      sourceUrl: "https://example.com",
    };

    await upsertReviews(app, [
      {
        id: "recent",
        appId: app.id,
        platform: "ios",
        content: "Recent",
        author: "User",
        score: 5,
        submittedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        fetchedAt: new Date().toISOString(),
      },
      {
        id: "stale",
        appId: app.id,
        platform: "ios",
        content: "Stale",
        author: "User",
        score: 2,
        submittedAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
        fetchedAt: new Date().toISOString(),
      },
    ]);

    const reviews = await loadReviews(app.id, "ios");
    expect(reviews).toHaveLength(1);
    expect(reviews[0].id).toBe("recent");
  });
});
