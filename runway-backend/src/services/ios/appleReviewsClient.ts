import axios from "axios";

export interface AppleLabelField {
  label: string;
}

export interface AppleReviewEntry {
  id: AppleLabelField;
  content: AppleLabelField;
  author: {
    name: AppleLabelField;
  };
  "im:rating": AppleLabelField;
  updated: AppleLabelField;
}

export interface AppleReviewsFeed {
  feed: {
    entry?: AppleReviewEntry | AppleReviewEntry[];
  };
}

export async function fetchReviews(sourceUrl: string): Promise<AppleReviewsFeed> {
  try {
    console.log(`[IOS] Fetching reviews from ${sourceUrl}`);
    const response = await axios.get<AppleReviewsFeed>(sourceUrl);
    return response.data;
  } catch (error) {
    console.error(`[IOS] Failed to fetch reviews: ${(error as Error).message}`);
    throw error;
  }
}
