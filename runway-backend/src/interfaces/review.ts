import type { Platform } from "./platform.js";

export interface Review {
  id: string;
  appId: string;
  platform: Platform;
  content: string;
  author: string;
  score: number;
  submittedAt: string;
  fetchedAt: string;
}

export interface ReviewFile {
  appId: string;
  platform: Platform;
  lastFetchedAt: string;
  reviews: Review[];
}

export interface ReviewQueryFilters {
  username?: string;
  reviewId?: string;
  score?: number;
}
