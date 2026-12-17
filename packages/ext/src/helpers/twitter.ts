import { BaseHelper } from "./base";

export default class TwitterHelper extends BaseHelper {
  async getVideoId(url: URL) {
    const videoId = /status\/([^/]+)/.exec(url.pathname)?.[1];
    if (videoId) {
      return videoId;
    }

    const postEl = this.video?.closest(
      '[role="article"], [data-testid="tweet"]',
    );
    const newLink = postEl?.querySelector<HTMLLinkElement>(
      'a.absolute.inset-0.pointer-events-none, a[role="link"][aria-label]',
    )?.href;
    return newLink ? /status\/([^/]+)/.exec(newLink)?.[1] : undefined;
  }
}
