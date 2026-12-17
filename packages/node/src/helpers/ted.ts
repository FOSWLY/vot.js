import type { RequestLang } from "@vot.js/shared/types/data";
import { availableLangs } from "@vot.js/shared/consts";
import {
  tedPlayerFromHtml,
  tedTalkSlug,
  tedVideoPayload,
} from "@vot.js/shared/utils/ted";

import type { MinimalVideoData } from "../types/client";
import { BaseHelper, VideoHelperError } from "./base";

export default class TedHelper extends BaseHelper {
  async getVideoId(url: URL) {
    return tedTalkSlug(url);
  }

  async getVideoData(videoId: string): Promise<MinimalVideoData | undefined> {
    const pageUrl = `https://www.ted.com/talks/${videoId}`;
    const response = await this.fetch(pageUrl);
    if (!response.ok) {
      throw new VideoHelperError(
        `Failed to load TED talk ${videoId}: ${response.status}`,
      );
    }

    const player = tedPlayerFromHtml(await response.text());
    const payload = player ? tedVideoPayload(player, videoId) : undefined;
    if (!payload) {
      throw new VideoHelperError(`Failed to find TED media for ${videoId}`);
    }

    const detectedLanguage = payload.detectedLanguage?.toLowerCase();
    return {
      url: payload.url,
      duration: payload.duration,
      title: payload.title,
      ...(detectedLanguage &&
      availableLangs.includes(detectedLanguage as RequestLang)
        ? { detectedLanguage: detectedLanguage as RequestLang }
        : {}),
      translationHelp: [
        {
          target: "video_file_url",
          targetUrl: payload.mediaUrl,
        },
      ],
    };
  }
}
