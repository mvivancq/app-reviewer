import { APPS_FILE } from "../constants/paths.js";
import type { StoredApp } from "../interfaces/app.js";
import { buildIosSourceUrl } from "../utils/iosSourceUrl.js";
import { readJson, writeJson } from "./fileStorage.js";

export async function getApps(): Promise<StoredApp[]> {
  const apps = await readJson<StoredApp[]>(APPS_FILE);
  return apps ?? [];
}

export async function getAppById(id: string): Promise<StoredApp | undefined> {
  const apps = await getApps();
  return apps.find((app) => app.id === id);
}

export async function addApp(input: {
  id: string;
  name: string;
}): Promise<StoredApp> {
  const apps = await getApps();

  if (apps.some((app) => app.id === input.id)) {
    throw new Error(`App ${input.id} already exists`);
  }

  const newApp: StoredApp = {
    id: input.id,
    name: input.name.trim(),
    platform: "ios",
    sourceUrl: buildIosSourceUrl(input.id),
  };

  await writeJson(APPS_FILE, [...apps, newApp]);
  return newApp;
}
