import Logger from "@vot.js/shared/utils/logger";
import type { MinimalVideoData } from "../types/client";
import { BaseHelper, VideoHelperError } from "./base";
import { querySelectorDeep } from "../utils/dom";

export default class RedditHelper extends BaseHelper {
  private getPlayerForVideo(): HTMLElement | undefined {
    let element: Element | undefined = this.video;

    while (element) {
      if (
        typeof element.matches === "function" &&
        element.matches("shreddit-player-2, shreddit-player")
      ) {
        return element as HTMLElement;
      }

      const root =
        typeof element.getRootNode === "function"
          ? element.getRootNode()
          : undefined;
      element =
        element.parentElement ??
        (root && "host" in root ? (root as ShadowRoot).host : undefined);
    }
  }

  private getPostIdFromVideo(baseUrl: URL): string | undefined {
    let element: Element | undefined = this.video;

    while (element) {
      if (element.matches("shreddit-post")) {
        const permalink =
          element.getAttribute("permalink") ??
          element
            .querySelector<HTMLAnchorElement>('a[href*="/comments/"]')
            ?.getAttribute("href");
        if (!permalink) {
          return undefined;
        }

        try {
          const postUrl = new URL(permalink, baseUrl.origin);
          return /\/r\/(([^/]+)\/([^/]+)\/([^/]+)\/([^/]+))/.exec(
            postUrl.pathname,
          )?.[1];
        } catch {
          return undefined;
        }
      }

      const root =
        typeof element.getRootNode === "function"
          ? element.getRootNode()
          : undefined;
      element =
        element.parentElement ??
        (root && "host" in root ? (root as ShadowRoot).host : undefined);
    }
  }

  private getContentUrl(): string | undefined {
    const isLegacyPlayer = this.service?.additionalData === "old";
    const videoPlayer = isLegacyPlayer ? undefined : this.getPlayerForVideo();
    const player = isLegacyPlayer
      ? document.querySelector<HTMLElement>("[data-hls-url]")
      : (videoPlayer ??
        querySelectorDeep<HTMLElement>("shreddit-player-2, shreddit-player"));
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
    const video = isLegacyPlayer ? undefined : (this.video ?? playerVideo);
    const videoSource = video?.querySelector<HTMLSourceElement>(
      'source[type="application/vnd.apple.mpegURL"]',
    );
    if (isLegacyPlayer) {
      const source = player?.dataset.hlsUrl;
      if (!source) {
        return;
      }

      try {
        return new URL(source.replaceAll("&amp;", "&"), document.baseURI).href;
      } catch {
        return;
      }
    }

    const sources = videoPlayer
      ? [
          sourceElement?.getAttribute("src"),
          player?.getAttribute("src"),
          (player as HTMLVideoElement | null)?.src,
          video?.currentSrc,
          video?.getAttribute("src"),
          videoSource?.getAttribute("src"),
        ]
      : [
          player?.getAttribute("src"),
          (player as HTMLVideoElement | null)?.src,
          sourceElement?.getAttribute("src"),
          video?.currentSrc,
          video?.getAttribute("src"),
          videoSource?.getAttribute("src"),
        ];

    for (const source of sources) {
      if (!source) {
        continue;
      }

      try {
        const contentUrl = new URL(
          source.replaceAll("&amp;", "&"),
          document.baseURI,
        );
        if (
          contentUrl.protocol !== "blob:" &&
          !contentUrl.pathname.toLowerCase().endsWith(".gif")
        ) {
          return contentUrl.href;
        }
      } catch {
        continue;
      }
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
    return (
      /\/r\/(([^/]+)\/([^/]+)\/([^/]+)\/([^/]+))/.exec(url.pathname)?.[1] ??
      this.getPostIdFromVideo(url)
    );
  }
}
