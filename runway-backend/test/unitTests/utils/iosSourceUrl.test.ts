import { buildIosSourceUrl } from "../../../src/utils/iosSourceUrl.js";

describe("buildIosSourceUrl", () => {
  it("builds the Apple RSS URL for an app id", () => {
    expect(buildIosSourceUrl("595068606")).toBe(
      "https://itunes.apple.com/us/rss/customerreviews/id=595068606/sortBy=mostRecent/page=1/json"
    );
  });
});
