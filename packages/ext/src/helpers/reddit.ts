import Logger from "@vot.js/shared/utils/logger";
import type { MinimalVideoData } from "../types/client";
import { BaseHelper, VideoHelperError } from "./base";
import { querySelectorDeep } from "../utils/dom";

export default class RedditHelper extends BaseHelper {
  private getContentUrl(): string | undefined {
    const isLegacyPlayer = this.service?.additionalData === "old";
    const player = isLegacyPlayer
      ? document.querySelector<HTMLElement>("[data-hls-url]")
      : querySelectorDeep<HTMLElement>("shreddit-player-2, shreddit-player");
    const playerRoot = player?.shadowRoot ?? player;
    const sourceElement = playerRoot
      ? querySelectorDeep<HTMLSourceElement>(
          'source[type="application/vnd.apple.mpegURL"]',
          playerRoot,
        )
      : undefined;
    const playerVideo = playerRoot
      ? querySelectorDeep<HTMLVideoElement>("video", playerRoot)
      : undefined;
    const video = isLegacyPlayer ? undefined : (playerVideo ?? this.video);
    const videoSource = video?.querySelector<HTMLSourceElement>(
      'source[type="application/vnd.apple.mpegURL"]',
    );
    const source = isLegacyPlayer
      ? player?.dataset.hlsUrl
      : player?.getAttribute("src") ||
        (player as HTMLVideoElement | null)?.src ||
        video?.currentSrc ||
        video?.getAttribute("src") ||
        videoSource?.getAttribute("src") ||
        sourceElement?.getAttribute("src");

    if (!source) {
      return;
    }

    try {
      return new URL(source.replaceAll("&amp;", "&"), document.baseURI).href;
    } catch {
      return;
    }
  }

  async getVideoData(videoId: string): Promise<MinimalVideoData | undefined> {
    try {
      const contentUrl = this.getContentUrl();
      if (!contentUrl) {
        throw new VideoHelperError("Failed to find content url");
      }

      return { url: contentUrl };
    } catch (err) {
      Logger.error(
        `Failed to get reddit video data by video ID: ${videoId}`,
        (err as Error).message,
      );
      return undefined;
    }
  }

  async getVideoId(url: URL) {
    return /\/r\/(([^/]+)\/([^/]+)\/([^/]+)\/([^/]+))/.exec(url.pathname)?.[1];
  }
}
