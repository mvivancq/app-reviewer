import type { NextFunction, Request, Response } from "express";
import * as yup from "yup";
import type { ReviewQueryFilters } from "../../interfaces/review.js";

export const validateGetReviews =
  () =>
  async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
      await getReviewsSchema.validate({
        params: req.params,
        query: req.query,
      });
      return next();
    } catch (error) {
      return res.status(400).json({ error: (error as Error).message });
    }
  };

const getReviewsSchema = yup.object({
  params: yup.object({
    appId: yup.string().required(),
  }),
  query: yup.object({
    username: yup.string().optional(),
    reviewId: yup.string().optional(),
    score: yup
      .number()
      .transform((value, originalValue) => {
        if (originalValue === undefined || originalValue === "") {
          return undefined;
        }
        return Number(originalValue);
      })
      .integer()
      .min(1)
      .max(5)
      .optional(),
  }),
});

export function parseReviewQuery(query: Request["query"]): ReviewQueryFilters {
  const filters: ReviewQueryFilters = {};

  if (typeof query.username === "string") {
    filters.username = query.username;
  }
  if (typeof query.reviewId === "string") {
    filters.reviewId = query.reviewId;
  }
  if (query.score !== undefined && query.score !== "") {
    filters.score = Number(query.score);
  }

  return filters;
}
