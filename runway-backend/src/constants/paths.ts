import path from "path";

const storageRoot = process.env.STORAGE_PATH ?? "./storage";

export const STORAGE_ROOT = path.resolve(storageRoot);
export const APPS_FILE = path.join(STORAGE_ROOT, "apps.json");
export const REVIEWS_DIR = path.join(STORAGE_ROOT, "reviews");

export function getReviewFilePath(appId: string, platform: string): string {
  return path.join(REVIEWS_DIR, `${platform}-${appId}.json`);
}
