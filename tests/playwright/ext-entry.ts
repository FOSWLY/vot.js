import type { ServiceConf } from "../../packages/ext/src/types/service";
import { VideoService } from "../../packages/core/src/types/service";
import { BaseHelper } from "../../packages/ext/src/helpers/base";
import type { MinimalVideoData } from "../../packages/ext/src/types/client";
import { availableHelpers } from "../../packages/ext/src/helpers";
import { getVideoData } from "../../packages/ext/src/utils/videoData";

declare global {
  interface Window {
    __votExtTest: (service: ServiceConf) => Promise<unknown>;
  }
}

class SyntheticHelper extends BaseHelper {
  async getVideoId(_url: URL): Promise<string | undefined> {
    return document.querySelector<HTMLElement>("[data-video-id]")?.dataset
      .videoId;
  }

  async getVideoData(videoId: string): Promise<MinimalVideoData | undefined> {
    return {
      url: `https://media.example.test/videos/${videoId}.mp4`,
      duration: 42,
    };
  }
}

const helpers = availableHelpers as unknown as Record<
  string,
  typeof BaseHelper
>;
helpers[VideoService.custom] = SyntheticHelper;

window.__votExtTest = (service) => getVideoData(service, { referer: "" });
