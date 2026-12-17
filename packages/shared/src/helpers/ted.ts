import { availableLangs } from "../data/consts";
import { RequestLang } from "../types/data";

export type TedH264File = {
  bitrate?: number;
  file?: string;
};

export type TedPlayerData = {
  canonical?: string;
  duration?: number;
  nativeLanguage?: string;
  title?: string;
  resources?: {
    hls?: {
      stream?: string;
    };
    h264?: TedH264File[];
  };
};

export type TedVideoPayload = {
  url: string;
  mediaUrl: string;
  duration?: number;
  title?: string;
  detectedLanguage?: string;
};

const TED_HOST_RE = /^(?:(?:www|embed)\.)?ted\.com$/i;
const TED_TALK_RE = /^\/talks\/([^/?#]+)/;
const NEXT_DATA_RE =
  /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/;
const H264_RE = /"bitrate":(\d+),"file":"(https:\/\/[^"]+\.mp4)"/g;
const HLS_RE = /"stream":"(https:\/\/hls\.ted\.com\/[^"]+\.m3u8[^"]*)"/;
const DURATION_RE = /"duration":(\d+),"event"/;

export function tedTalkSlug(url: URL): string | undefined {
  if (!TED_HOST_RE.test(url.hostname)) {
    return undefined;
  }

  return TED_TALK_RE.exec(url.pathname)?.[1];
}

function isTedPlayer(value: unknown): value is TedPlayerData {
  if (!value || typeof value !== "object") {
    return false;
  }

  const resources = (value as TedPlayerData).resources;
  if (!resources || typeof resources !== "object") {
    return false;
  }

  return "h264" in resources || "hls" in resources;
}

export function findTedPlayer(
  value: unknown,
  depth = 0,
): TedPlayerData | undefined {
  if (depth > 12 || !value || typeof value !== "object") {
    return undefined;
  }

  if (isTedPlayer(value)) {
    return value;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findTedPlayer(item, depth + 1);
      if (found) {
        return found;
      }
    }
    return undefined;
  }

  for (const nested of Object.values(value as Record<string, unknown>)) {
    const found = findTedPlayer(nested, depth + 1);
    if (found) {
      return found;
    }
  }

  return undefined;
}

function tedPlayerFromLooseHtml(html: string): TedPlayerData | undefined {
  const loose = html.replace(/\\\//g, "/").replace(/\\"/g, '"');
  const h264: TedH264File[] = [];
  for (const match of loose.matchAll(H264_RE)) {
    h264.push({ bitrate: Number(match[1]), file: match[2] });
  }

  const stream = HLS_RE.exec(loose)?.[1];
  if (!h264.length && !stream) {
    return undefined;
  }

  const duration = DURATION_RE.exec(loose)?.[1];
  return {
    duration: duration ? Number(duration) : undefined,
    resources: {
      h264,
      hls: stream ? { stream } : undefined,
    },
  };
}

export function tedPlayerFromHtml(html: string): TedPlayerData | undefined {
  const nextData = NEXT_DATA_RE.exec(html)?.[1];
  if (nextData) {
    try {
      const player = findTedPlayer(JSON.parse(nextData));
      if (player) {
        return player;
      }
    } catch {
      // Embed pages keep the same fields in an escaped script payload.
    }
  }

  return tedPlayerFromLooseHtml(html);
}

export function tedMediaUrl(player: TedPlayerData): string | undefined {
  const mp4 = (player.resources?.h264 ?? [])
    .flatMap((item) => {
      if (!item.file?.includes(".mp4")) {
        return [];
      }

      return [
        {
          bitrate: item.bitrate ?? Number.POSITIVE_INFINITY,
          file: item.file,
        },
      ];
    })
    .sort((a, b) => a.bitrate - b.bitrate)[0]?.file;
  if (mp4) {
    return mp4;
  }

  const stream = player.resources?.hls?.stream;
  if (stream?.includes(".m3u8")) {
    return stream;
  }

  return undefined;
}

export function tedVideoPayload(
  player: TedPlayerData,
  videoId: string,
): TedVideoPayload | undefined {
  const mediaUrl = tedMediaUrl(player);
  if (!mediaUrl) {
    return undefined;
  }

  const canonical = player.canonical?.split("?")[0];
  return {
    url: canonical?.includes("/talks/")
      ? canonical
      : `https://www.ted.com/talks/${videoId}`,
    mediaUrl,
    duration: player.duration,
    title: player.title,
    detectedLanguage: player.nativeLanguage,
  };
}

export function getVideoDataResult(
  player: TedPlayerData | undefined,
  videoId: string,
) {
  const payload = player ? tedVideoPayload(player, videoId) : undefined;
  if (!payload) {
    return undefined;
  }

  const detectedLanguage = payload.detectedLanguage?.toLowerCase() as
    | RequestLang
    | undefined;
  return {
    url: payload.url,
    duration: payload.duration,
    title: payload.title,
    ...(detectedLanguage && availableLangs.includes(detectedLanguage)
      ? { detectedLanguage: detectedLanguage }
      : {}),
    translationHelp: [
      {
        target: "video_file_url",
        targetUrl: payload.mediaUrl,
      },
    ],
  };
}
