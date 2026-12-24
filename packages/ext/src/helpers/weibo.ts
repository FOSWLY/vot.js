import { getFeedLinkUrl } from "../utils/feed";
import { BaseHelper } from "./base";

const weiboVideoIdRe = /^\d+:(?:[\da-f]{32}|\d{16,})$/i;
const weiboLayerIdRe = /^[A-Za-z0-9]+$/;
const weiboHostRe = /^(?:www\.)?weibo\.com$/;
const weiboLoginPathRe = /^\/newlogin\/?$/;
const weiboPostPathRe =
  /^\/(?:\d+\/[A-Za-z0-9]+|0\/[A-Za-z0-9]+|tv\/show\/\d+:(?:[\da-f]{32}|\d{16,}))\/?$/i;
const weiboFeedCardSelector = ".wbpro-scroller-item";
const weiboFeedLinkSelector = 'a[class*="_time_"][href]';

function getWeiboVideoId(url: URL): string | undefined {
  if (url.hostname === "video.weibo.com") {
    const fid = url.searchParams.get("fid");
    return fid && weiboVideoIdRe.test(fid) ? `tv/show/${fid}` : undefined;
  }

  if (weiboHostRe.test(url.host)) {
    const pathname = url.pathname.replace(/\/+$/, "");
    if (weiboPostPathRe.test(pathname)) {
      return pathname.slice(1);
    }

    if (weiboLoginPathRe.test(url.pathname)) {
      const nestedUrl = url.searchParams.get("url");
      if (nestedUrl) {
        try {
          const parsedNestedUrl = new URL(nestedUrl, url.origin);
          if (parsedNestedUrl.href !== url.href) {
            const nestedVideoId = getWeiboVideoId(parsedNestedUrl);
            if (nestedVideoId) {
              return nestedVideoId;
            }
          }
        } catch {
          // ignore invalid wrapped urls
        }
      }

      const layerId = url.searchParams.get("layerid");
      if (layerId && weiboLayerIdRe.test(layerId)) {
        return `0/${layerId}`;
      }
    }
  }
}

export default class WeiboHelper extends BaseHelper {
  async getVideoId(url: URL): Promise<string | undefined> {
    const videoId = getWeiboVideoId(url);
    if (videoId) {
      return videoId;
    }

    const feedLink = getFeedLinkUrl(
      this.video,
      weiboFeedCardSelector,
      weiboFeedLinkSelector,
      url,
    );
    if (!feedLink) {
      return undefined;
    }

    return getWeiboVideoId(new URL(feedLink, url.origin));
  }
}
