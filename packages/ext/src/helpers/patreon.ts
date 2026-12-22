import type * as Patreon from "@vot.js/shared/types/helpers/patreon";
import Logger from "@vot.js/shared/utils/logger";
import type { MinimalVideoData } from "../types/client";
import { BaseHelper } from "./base";

type PatreonMediaResponse = {
  data?: {
    attributes?: {
      download_url?: string | null;
      display?: {
        url?: string | null;
        viewer_playback_data?: { url?: string | null };
      } | null;
    };
  };
};

type PatreonIncludedMedia = {
  type?: string;
  attributes?: {
    download_url?: string | null;
    display?: {
      url?: string | null;
      viewer_playback_data?: { url?: string | null };
    } | null;
  };
};

export default class PatreonHelper extends BaseHelper {
  API_ORIGIN = "https://www.patreon.com/api";

  private getRequestOptions(referer: string) {
    return {
      credentials: "include" as const,
      headers: {
        Accept: "application/json",
      },
      referrer: referer,
    };
  }

  async getPosts(
    postId: number | string,
  ): Promise<Patreon.PostsResponse | false> {
    try {
      const params = new URLSearchParams({
        "fields[media]": "download_url,mimetype,size_bytes,file_name",
        "fields[post]":
          "comment_count,content,content_teaser_text,cleaned_teaser_text,embed,image,like_count,post_file,published_at,title,current_user_can_view",
        "fields[post_tag]": "value",
        "fields[user]": "full_name,url",
        "fields[campaign]": "url,name,patron_count",
        "json-api-use-default-includes": "false",
        include: "audio,user,user_defined_tags,campaign,attachments_media",
        "json-api-version": "1.0",
      });
      const url = `${this.API_ORIGIN}/posts/${postId}?${params.toString()}`;
      const options = this.getRequestOptions(
        this.referer || `https://www.patreon.com/posts/${postId}`,
      );
      const res = await this.fetch(url, options);
      if (!res.ok) {
        throw new Error(`Patreon API returned ${res.status}`);
      }
      return (await res.json()) as Patreon.PostsResponse;
    } catch (err: unknown) {
      Logger.error(
        `Failed to get patreon posts by postId: ${postId}.`,
        (err as Error).message,
      );
      return false;
    }
  }

  async getMedia(mediaId: string): Promise<PatreonMediaResponse | false> {
    try {
      const url = `${this.API_ORIGIN}/media/${mediaId}`;
      const options = this.getRequestOptions(
        this.referer || "https://www.patreon.com/",
      );
      const res = await this.fetch(url, options);
      if (!res.ok) {
        throw new Error(`Patreon media API returned ${res.status}`);
      }
      return (await res.json()) as PatreonMediaResponse;
    } catch (err: unknown) {
      Logger.error(
        `Failed to get patreon media by id: ${mediaId}.`,
        (err as Error).message,
      );
      return false;
    }
  }

  async getVideoData(
    postId: string | number,
  ): Promise<MinimalVideoData | undefined> {
    const playerUrl =
      this.video?.currentSrc ||
      document.querySelector<HTMLVideoElement>("video[src]")?.currentSrc ||
      document.querySelector<HTMLSourceElement>("video source[src]")?.src;
    if (playerUrl) {
      return { url: playerUrl };
    }

    const postData = await this.getPosts(postId);
    const attributes =
      postData === false ? undefined : postData.data?.attributes;
    if (!attributes) {
      return undefined;
    }

    const postFileUrl = attributes.post_file?.url;
    if (postFileUrl) {
      return { url: postFileUrl };
    }

    for (const included of postData === false
      ? []
      : (postData.included ?? [])) {
      const media = included as PatreonIncludedMedia;
      if (media.type !== "media") {
        continue;
      }
      const mediaUrl =
        media.attributes?.display?.viewer_playback_data?.url ??
        media.attributes?.display?.url ??
        media.attributes?.download_url;
      if (mediaUrl) {
        return { url: mediaUrl };
      }
    }

    const mediaIds = new Set<string>();
    const addMediaIds = (value: unknown): void => {
      if (Array.isArray(value)) {
        value.forEach(addMediaIds);
        return;
      }
      if (!value || typeof value !== "object") {
        return;
      }
      for (const [key, nestedValue] of Object.entries(value)) {
        if (
          key === "media_id" &&
          (typeof nestedValue === "string" || typeof nestedValue === "number")
        ) {
          mediaIds.add(String(nestedValue));
        } else {
          addMediaIds(nestedValue);
        }
      }
    };

    const contentJson = (
      attributes as Patreon.PostDataAttributes & {
        content_json_string?: string | null;
      }
    ).content_json_string;
    if (contentJson) {
      try {
        addMediaIds(JSON.parse(contentJson));
      } catch {
        // Patreon can return incomplete content JSON while a post is processing.
      }
    }
    for (const mediaMatch of attributes.content?.matchAll(
      /data-media-id=["'](\d+)["']/g,
    ) ?? []) {
      mediaIds.add(mediaMatch[1]);
    }
    if (attributes.post_file?.media_id) {
      mediaIds.add(String(attributes.post_file.media_id));
    }

    for (const mediaId of mediaIds) {
      const mediaData = await this.getMedia(mediaId);
      const mediaAttributes =
        mediaData === false ? undefined : mediaData.data?.attributes;
      const mediaUrl =
        mediaAttributes?.display?.viewer_playback_data?.url ??
        mediaAttributes?.display?.url ??
        mediaAttributes?.download_url;
      if (mediaUrl) {
        return { url: mediaUrl };
      }
    }
    return undefined;
  }

  async getVideoId(url: URL) {
    return (
      /\/posts\/(?:[^/]+-)?(\d+)/.exec(url.pathname)?.[1] ??
      url.searchParams.get("hid") ??
      undefined
    );
  }
}
