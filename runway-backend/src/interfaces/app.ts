import type { Platform } from "./platform.js";

export interface StoredApp {
  id: string;
  name: string;
  platform: Platform;
  sourceUrl: string;
}

export interface AppListItem {
  id: string;
  name: string;
  platform: Platform;
}
