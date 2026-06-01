import type { Review, ReviewQueryFilters } from "../interfaces/review.js";

function sortNewestFirst(reviews: Review[]): Review[] {
  return [...reviews].sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  );
}

export function filterReviews(reviews: Review[], filters: ReviewQueryFilters): Review[] {
  let result = [...reviews];

  if (filters.reviewId) {
    result = result.filter((review) => review.id === filters.reviewId);
  }

  if (filters.username) {
    const needle = filters.username.toLowerCase();
    result = result.filter((review) => review.author.toLowerCase().includes(needle));
  }

  if (filters.score !== undefined) {
    result = result.filter((review) => review.score === filters.score);
  }

  return sortNewestFirst(result);
}
