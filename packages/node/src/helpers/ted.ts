import {
  tedPlayerFromHtml,
  tedTalkSlug,
  getVideoDataResult,
} from "@vot.js/shared/helpers/ted";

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
    const data = getVideoDataResult(player, videoId);
    if (!data) {
      throw new VideoHelperError(`Failed to find TED media for ${videoId}`);
    }

    return data as MinimalVideoData;
  }
}
