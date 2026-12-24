import { BaseHelper } from "./base";
import { getFeedLink } from "../utils/feed";

export default class TwitterHelper extends BaseHelper {
  async getVideoId(url: URL) {
    const videoId = /status\/([^/]+)/.exec(url.pathname)?.[1];
    if (videoId) {
      return videoId;
    }

    const newLink = getFeedLink(
      this.video,
      '[role="article"], [data-testid="tweet"]',
      'a.absolute.inset-0.pointer-events-none, a[role="link"][aria-label]',
    )?.href;
    return newLink ? /status\/([^/]+)/.exec(newLink)?.[1] : undefined;
  }
}
