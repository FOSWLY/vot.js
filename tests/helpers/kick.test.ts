import { describe, expect, test } from "bun:test";
import NodeKickHelper from "../../packages/node/src/helpers/kick";
import ExtKickHelper from "../../packages/ext/src/helpers/kick";

const videoId = "01a29a7e-1178-73e1-9dff-5da934b6f3d1";
const channelId = "30993522";
const recordingUrl = "https://stream.kick.com/video/master.m3u8";
const videoResponse = {
  data: {
    channel: { id: Number(channelId), slug: "eskrotos", username: "Eskrotos" },
    duration: 18812,
    id: videoId,
    recording_url: recordingUrl,
    title: "Example stream",
  },
  message: "Success",
};

const createFetch = (responses: Record<string, unknown>) => {
  const requests: string[] = [];
  const fetchFn = async (input: string | URL | Request) => {
    const url = String(input);
    requests.push(url);
    const response = responses[url];
    if (!response) {
      throw new Error(`Unexpected request: ${url}`);
    }
    return Response.json(response);
  };
  return { fetchFn, requests };
};

describe.each([
  ["node", NodeKickHelper],
  ["extension", ExtKickHelper],
])("Kick %s helper", (_runtime, KickHelper) => {
  test("gets VOD info from the current video endpoint", async () => {
    const endpoint = `https://web.kick.com/api/v1/channels/${channelId}/videos/${videoId}`;
    const { fetchFn, requests } = createFetch({
      "https://kick.com/api/v2/channels/eskrotos": {
        id: Number(channelId),
      },
      [endpoint]: videoResponse,
    });
    if (typeof window === "undefined") {
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: { location: { origin: "https://kick.com" } },
      });
    }
    const helper = new KickHelper({
      fetchFn,
      referer: "https://kick.com/",
      origin: "https://kick.com",
    });

    const videoRef = await helper.getVideoId(
      new URL(`https://kick.com/eskrotos/videos/${videoId}`),
    );
    expect(videoRef).toBe(`videos/eskrotos/${videoId}`);
    if (!videoRef) {
      throw new Error("Kick video URL was not recognized");
    }
    const result = await helper.getVideoData(videoRef);

    expect(requests).toEqual([
      "https://kick.com/api/v2/channels/eskrotos",
      endpoint,
    ]);
    expect(result).toEqual({
      url: recordingUrl,
      duration: 18812,
      title: "Example stream",
    });
  });

  test("keeps supporting VOD ids without a channel slug", async () => {
    const endpoint = `https://kick.com/api/v1/video/${videoId}`;
    const legacyResponse = {
      source: recordingUrl,
      livestream: { duration: 18812000, session_title: "Example stream" },
    };
    const { fetchFn, requests } = createFetch({ [endpoint]: legacyResponse });
    if (typeof window === "undefined") {
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: { location: { origin: "https://kick.com" } },
      });
    }
    const helper = new KickHelper({
      fetchFn,
      referer: "https://kick.com/",
      origin: "https://kick.com",
    });

    const result = await helper.getVideoData(`videos/${videoId}`);

    expect(requests).toEqual([endpoint]);
    expect(result).toEqual({
      url: recordingUrl,
      duration: 18812,
      title: "Example stream",
    });
  });

  test("returns no URL when Kick cannot resolve the recording", async () => {
    const endpoint = `https://web.kick.com/api/v1/channels/${channelId}/videos/${videoId}`;
    const { fetchFn } = createFetch({
      "https://kick.com/api/v2/channels/eskrotos": {
        id: Number(channelId),
      },
      [endpoint]: { data: { type: "VIDEO_NOT_FOUND" } },
    });
    const helper = new KickHelper({
      fetchFn,
      referer: "https://kick.com/",
      origin: "https://kick.com",
    });

    const result = await helper.getVideoData(`videos/eskrotos/${videoId}`);

    expect(result).toBeUndefined();
  });

  test("keeps clip URL parsing and playback info", async () => {
    const clipId = "clip_01J3K1KCNRFEDAH62QYFNX7ANM";
    const endpoint = `https://kick.com/api/v2/clips/${clipId}`;
    const { fetchFn, requests } = createFetch({
      [endpoint]: {
        clip: {
          clip_url: "https://clips.kick.com/video.mp4",
          duration: 45,
          title: "Example clip",
        },
      },
    });
    const helper = new KickHelper({
      fetchFn,
      referer: "https://kick.com/",
      origin: "https://kick.com",
    });

    const clipRef = await helper.getVideoId(
      new URL(`https://kick.com/eskrotos/clips/${clipId}`),
    );
    const result = clipRef ? await helper.getVideoData(clipRef) : undefined;

    expect(clipRef).toBe(`clips/${clipId}`);
    expect(requests).toEqual([endpoint]);
    expect(result).toEqual({
      url: "https://clips.kick.com/video.mp4",
      duration: 45,
      title: "Example clip",
    });
  });
});
