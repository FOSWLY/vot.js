import { BaseHelper } from "./base";
import { getFeedLinkUrl } from "../utils/feed";

const BLUESKY_FEED_SELECTOR =
  '[data-testid^="feedItem-by-"], [data-testid^="postThreadItem-by-"]';

export default class BlueskyHelper extends BaseHelper {
  async getVideoId(url: URL) {
    return (
      getFeedLinkUrl(
        this.video,
        BLUESKY_FEED_SELECTOR,
        'a[href*="/post/"]',
        url,
      ) ?? url.href
    );
  }
}
