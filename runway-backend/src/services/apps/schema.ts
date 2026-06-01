import type { NextFunction, Request, Response } from "express";
import * as yup from "yup";

export const validateParams =
  (schema: yup.ObjectSchema<{ appId: string }>) =>
  async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
      await schema.validate(req.params);
      return next();
    } catch (error) {
      return res.status(400).json({ error: (error as Error).message });
    }
  };

export const validateCreateApp =
  () =>
  async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
      await createAppBodySchema.validate(req.body);
      return next();
    } catch (error) {
      return res.status(400).json({ error: (error as Error).message });
    }
  };

export const appIdParamsSchema = yup.object({
  appId: yup.string().required(),
});

export const createAppBodySchema = yup.object({
  id: yup
    .string()
    .matches(/^\d+$/, "App id must be numeric")
    .required(),
  name: yup.string().trim().min(1, "Name is required").required(),
});
