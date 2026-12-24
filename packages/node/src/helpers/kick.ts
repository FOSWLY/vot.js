import type * as Kick from "@vot.js/shared/types/helpers/kick";
import Logger from "@vot.js/shared/utils/logger";
import type { MinimalVideoData } from "../types/client";
import { BaseHelper } from "./base";

export default class KickHelper extends BaseHelper {
  API_ORIGIN = "https://kick.com/api";

  async getClipInfo(clipId: string): Promise<MinimalVideoData | undefined> {
    try {
      const res = await this.fetch(`${this.API_ORIGIN}/v2/clips/${clipId}`);
      const data = (await res.json()) as Kick.ClipResponse;
      const { clip_url: url, duration, title } = data.clip;
      return {
        url,
        duration,
        title,
      };
    } catch (err: unknown) {
      Logger.error(
        `Failed to get kick clip info by clipId: ${clipId}.`,
        (err as Error).message,
      );
      return undefined;
    }
  }

  async getVideoInfo(videoId: string): Promise<MinimalVideoData | undefined> {
    try {
      const res = await this.fetch(`${this.API_ORIGIN}/v1/video/${videoId}`);
      const data = (await res.json()) as Kick.VideoResponse;
      const { source: url, livestream } = data;
      const { session_title: title, duration } = livestream;
      return {
        url,
        duration: Math.round(duration / 1000),
        title,
      };
    } catch (err: unknown) {
      Logger.error(
        `Failed to get kick video info by videoId: ${videoId}.`,
        (err as Error).message,
      );
      return undefined;
    }
  }

  async getVideoDetails(
    channelSlug: string,
    videoId: string,
  ): Promise<MinimalVideoData | undefined> {
    try {
      const channelResponse = await this.fetch(
        `https://kick.com/api/v2/channels/${channelSlug}`,
      );
      const channel = (await channelResponse.json()) as { id: number };
      const response = await this.fetch(
        `https://web.kick.com/api/v1/channels/${channel.id}/videos/${videoId}`,
      );
      const data = (await response.json()) as {
        data?: { recording_url?: string; duration?: number; title?: string };
      };
      const { recording_url: url, duration, title } = data.data ?? {};
      if (!url || duration === undefined || !title) {
        return undefined;
      }
      return { url, duration, title };
    } catch (err: unknown) {
      Logger.error(
        `Failed to get kick video info by videoId: ${videoId}.`,
        (err as Error).message,
      );
      return undefined;
    }
  }

  async getVideoData(videoId: string): Promise<MinimalVideoData | undefined> {
    if (videoId.startsWith("videos/")) {
      const [, channelSlug, id] =
        /^videos\/([^/]+)\/([^/]+)$/.exec(videoId) ?? [];
      return channelSlug && id
        ? await this.getVideoDetails(channelSlug, id)
        : await this.getVideoInfo(videoId.replace("videos/", ""));
    }
    return await this.getClipInfo(videoId.replace("clips/", ""));
  }

  async getVideoId(url: URL) {
    const [, channelSlug, type, id] =
      /^\/([^/]+)\/(videos|clips)\/([^/]+)\/?$/.exec(url.pathname) ?? [];
    if (!channelSlug || !type || !id) {
      return undefined;
    }
    return type === "videos" ? `videos/${channelSlug}/${id}` : `clips/${id}`;
  }
}
