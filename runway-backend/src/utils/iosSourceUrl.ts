export function buildIosSourceUrl(appId: string): string {
  return `https://itunes.apple.com/us/rss/customerreviews/id=${appId}/sortBy=mostRecent/page=1/json`;
}
