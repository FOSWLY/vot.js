import { expect, test } from "bun:test";
import { VideoService } from "../../packages/core/src/types/service";
import sites from "../../packages/ext/src/data/sites";
import ExtRedditHelper from "../../packages/ext/src/helpers/reddit";
import type { FetchFunction } from "../../packages/core/src/types/providers/base";

function setupRedditPage(querySelector: (selector: string) => unknown) {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const originalDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
  );
  const originalFetch = Object.getOwnPropertyDescriptor(globalThis, "fetch");
  const requests: string[] = [];
  const fetchFn: FetchFunction = async (input) => {
    requests.push(String(input));
    return new Response("Forbidden", { status: 403 });
  };

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location: new URL("https://www.reddit.com/r/") },
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: {
      baseURI: "https://www.reddit.com/r/interestingasfuck/comments/1yr2330/",
      referrer: "",
      querySelector,
      querySelectorAll() {
        return [];
      },
    },
  });
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    writable: true,
    value: fetchFn,
  });

  return {
    requests,
    fetchFn,
    restore() {
      for (const [name, descriptor] of [
        ["window", originalWindow],
        ["document", originalDocument],
        ["fetch", originalFetch],
      ] as const) {
        if (descriptor) {
          Object.defineProperty(globalThis, name, descriptor);
        } else {
          Reflect.deleteProperty(globalThis, name);
        }
      }
    },
  };
}

const postId =
  "interestingasfuck/comments/1yr2330/mongolian_bankhar_dog_walking_up_at_30c_22f";

test("extension Reddit service uses the positioned media wrapper selector", () => {
  const redditSites = sites.filter((site) => site.host === VideoService.reddit);
  const modernRedditSite = redditSites.find(
    (site) => site.additionalData !== "old",
  );

  expect(modernRedditSite?.selector).toBe(
    'div[slot="post-media-container"] > div',
  );
});

test("extension Reddit helper reads the current feed post through a shadow root", async () => {
  const feedPostId = "videos/comments/1abc234/example_video";
  const post = {
    getAttribute(name: string) {
      return name === "permalink" ? `/r/${feedPostId}/` : null;
    },
    matches(selector: string) {
      return selector === "shreddit-post";
    },
    querySelector() {
      return null;
    },
    parentElement: null,
  } as unknown as HTMLElement;
  const shadowRoot = { host: post } as unknown as ShadowRoot;
  const video = {
    matches() {
      return false;
    },
    getRootNode() {
      return shadowRoot;
    },
    parentElement: null,
  } as unknown as HTMLVideoElement;
  const helper = Object.create(ExtRedditHelper.prototype) as ExtRedditHelper;
  helper.video = video;

  expect(
    await helper.getVideoId(new URL("https://www.reddit.com/r/videos/")),
  ).toBe(feedPostId);
});

test("extension Reddit helper reads the current post URL without API access", async () => {
  const videoUrl = "https://v.redd.it/example/HLSPlaylist.m3u8?sig=a%2Fb&x=1";
  const player = {
    getAttribute(name: string) {
      return name === "src" ? videoUrl : null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLElement;
  const page = setupRedditPage((selector) =>
    selector === "shreddit-player-2, shreddit-player" ? player : null,
  );

  try {
    const helper = new ExtRedditHelper({ fetchFn: page.fetchFn, referer: "" });
    const data = await helper.getVideoData(postId);

    expect(data?.url).toBe(videoUrl);
    expect(page.requests).toEqual([]);
  } finally {
    page.restore();
  }
});

test("extension Reddit helper prefers the current post player", async () => {
  const postVideoUrl = "https://v.redd.it/current/HLSPlaylist.m3u8";
  const otherVideoUrl = "https://v.redd.it/other/HLSPlaylist.m3u8";
  const postPlayer = {
    getAttribute(name: string) {
      return name === "src" ? postVideoUrl : null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLElement;
  const otherVideo = {
    currentSrc: otherVideoUrl,
    src: otherVideoUrl,
    getAttribute(name: string) {
      return name === "src" ? otherVideoUrl : null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLVideoElement;
  const page = setupRedditPage((selector) => {
    if (selector === "shreddit-player-2, shreddit-player") return postPlayer;
    if (selector === "video") return otherVideo;
    return null;
  });

  try {
    const helper = new ExtRedditHelper({
      fetchFn: page.fetchFn,
      referer: "",
      video: otherVideo,
    });
    const data = await helper.getVideoData(postId);

    expect(data?.url).toBe(postVideoUrl);
  } finally {
    page.restore();
  }
});

test("extension Reddit helper does not reuse another feed post player", async () => {
  const currentVideoUrl = "https://v.redd.it/current/HLSPlaylist.m3u8";
  const previousVideoUrl = "https://v.redd.it/previous/HLSPlaylist.m3u8";
  const currentPlayer = {
    getAttribute(name: string) {
      return name === "src" ? currentVideoUrl : null;
    },
    matches(selector: string) {
      return selector === "shreddit-player-2, shreddit-player";
    },
    parentElement: null,
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLElement;
  const currentVideo = {
    currentSrc: currentVideoUrl,
    src: currentVideoUrl,
    matches() {
      return false;
    },
    parentElement: currentPlayer,
    getRootNode() {
      return document;
    },
    getAttribute(name: string) {
      return name === "src" ? currentVideoUrl : null;
    },
    querySelector() {
      return null;
    },
  } as unknown as HTMLVideoElement;
  const previousPlayer = {
    getAttribute(name: string) {
      return name === "src" ? previousVideoUrl : null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLElement;
  const page = setupRedditPage((selector) =>
    selector === "shreddit-player-2, shreddit-player" ? previousPlayer : null,
  );

  try {
    const helper = new ExtRedditHelper({
      fetchFn: page.fetchFn,
      referer: "",
      video: currentVideo,
    });
    const data = await helper.getVideoData(postId);

    expect(data?.url).toBe(currentVideoUrl);
  } finally {
    page.restore();
  }
});

test("extension Reddit helper prefers a player URL over a blob video URL", async () => {
  const playerUrl = "https://v.redd.it/current/HLSPlaylist.m3u8";
  const videoUrl = "blob:https://www.reddit.com/current-video";
  const currentPlayer = {
    getAttribute(name: string) {
      return name === "src" ? playerUrl : null;
    },
    matches(selector: string) {
      return selector === "shreddit-player-2, shreddit-player";
    },
    parentElement: null,
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLElement;
  const currentVideo = {
    currentSrc: videoUrl,
    src: videoUrl,
    matches() {
      return false;
    },
    parentElement: currentPlayer,
    getRootNode() {
      return document;
    },
    getAttribute(name: string) {
      return name === "src" ? videoUrl : null;
    },
    querySelector() {
      return null;
    },
  } as unknown as HTMLVideoElement;
  const page = setupRedditPage(() => null);

  try {
    const helper = new ExtRedditHelper({
      fetchFn: page.fetchFn,
      referer: "",
      video: currentVideo,
    });
    const data = await helper.getVideoData(postId);

    expect(data?.url).toBe(playerUrl);
  } finally {
    page.restore();
  }
});

test("extension Reddit helper rejects GIF previews served as MP4", async () => {
  const gifPreviewUrl =
    "https://preview.redd.it/hso6pqrp4b9i1.gif?width=640&format=mp4&s=e933a1db87dd060567553ce2c628eb6d3b6bbbc3";
  const player = {
    getAttribute(name: string) {
      return name === "src" ? gifPreviewUrl : null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLElement;
  const page = setupRedditPage((selector) =>
    selector === "shreddit-player-2, shreddit-player" ? player : null,
  );

  try {
    const helper = new ExtRedditHelper({ fetchFn: page.fetchFn, referer: "" });

    expect(await helper.getVideoData(postId)).toBeUndefined();
  } finally {
    page.restore();
  }
});

test("extension Reddit helper reads the player src property", async () => {
  const videoUrl = "https://v.redd.it/example/HLSPlaylist.m3u8?sig=a%2Fb";
  const player = {
    src: videoUrl,
    getAttribute() {
      return null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLElement;
  const page = setupRedditPage((selector) =>
    selector === "shreddit-player-2, shreddit-player" || selector === "video"
      ? player
      : null,
  );

  try {
    const helper = new ExtRedditHelper({ fetchFn: page.fetchFn, referer: "" });
    const data = await helper.getVideoData(postId);

    expect(data?.url).toBe(videoUrl);
    expect(page.requests).toEqual([]);
  } finally {
    page.restore();
  }
});

test("extension Reddit helper uses the supplied current video when no Reddit player is found", async () => {
  const videoUrl = "https://v.redd.it/current/HLSPlaylist.m3u8";
  const video = {
    currentSrc: videoUrl,
    src: videoUrl,
    getAttribute(name: string) {
      return name === "src" ? videoUrl : null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLVideoElement;
  const page = setupRedditPage(() => null);

  try {
    const helper = new ExtRedditHelper({
      fetchFn: page.fetchFn,
      referer: "",
      video,
    });
    const data = await helper.getVideoData(postId);

    expect(data?.url).toBe(videoUrl);
  } finally {
    page.restore();
  }
});

test("extension Reddit helper reads a current video's src while currentSrc is empty", async () => {
  const videoUrl = "https://v.redd.it/current/HLSPlaylist.m3u8";
  const video = {
    currentSrc: "",
    src: videoUrl,
    getAttribute(name: string) {
      return name === "src" ? videoUrl : null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLVideoElement;
  const page = setupRedditPage(() => null);

  try {
    const helper = new ExtRedditHelper({
      fetchFn: page.fetchFn,
      referer: "",
      video,
    });
    const data = await helper.getVideoData(postId);

    expect(data?.url).toBe(videoUrl);
  } finally {
    page.restore();
  }
});

test("extension Reddit helper reads the media URL from the player's shadow root", async () => {
  const videoUrl = "https://v.redd.it/example/HLSPlaylist.m3u8";
  const video = {
    currentSrc: videoUrl,
    getAttribute(name: string) {
      return name === "src" ? videoUrl : null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLVideoElement;
  const shadowRoot = {
    querySelector(selector: string) {
      return selector === "video" ? video : null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as ShadowRoot;
  const player = {
    shadowRoot,
    getAttribute() {
      return null;
    },
    querySelector() {
      return null;
    },
  } as unknown as HTMLElement;
  const page = setupRedditPage((selector) =>
    selector === "shreddit-player-2, shreddit-player" || selector === "video"
      ? player
      : null,
  );

  try {
    const helper = new ExtRedditHelper({ fetchFn: page.fetchFn, referer: "" });
    const data = await helper.getVideoData(postId);

    expect(data?.url).toBe(videoUrl);
    expect(page.requests).toEqual([]);
  } finally {
    page.restore();
  }
});

test("extension Reddit helper reads an HLS source when the player has no src", async () => {
  const videoUrl = "https://v.redd.it/example/HLSPlaylist.m3u8?sig=a%2Fb&x=1";
  const source = {
    getAttribute(name: string) {
      return name === "src" ? videoUrl : null;
    },
  } as HTMLSourceElement;
  const player = {
    getAttribute() {
      return null;
    },
    querySelector(selector: string) {
      return selector === 'source[type="application/vnd.apple.mpegURL"]'
        ? source
        : null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLElement;
  const page = setupRedditPage((selector) =>
    selector === "shreddit-player-2, shreddit-player" ? player : null,
  );

  try {
    const helper = new ExtRedditHelper({ fetchFn: page.fetchFn, referer: "" });
    const data = await helper.getVideoData(postId);

    expect(data?.url).toBe(videoUrl);
    expect(page.requests).toEqual([]);
  } finally {
    page.restore();
  }
});

test("extension Reddit helper finds a source inside the player shadow root", async () => {
  const videoUrl = "https://v.redd.it/example/HLSPlaylist.m3u8?sig=a%2Fb&x=1";
  const source = {
    getAttribute(name: string) {
      return name === "src" ? videoUrl : null;
    },
  } as HTMLSourceElement;
  const shadowRoot = {
    querySelector(selector: string) {
      return selector === 'source[type="application/vnd.apple.mpegURL"]'
        ? source
        : null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as ShadowRoot;
  const player = {
    shadowRoot,
    getAttribute() {
      return null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as unknown as HTMLElement;
  const page = setupRedditPage((selector) =>
    selector === "shreddit-player-2, shreddit-player" ? player : null,
  );

  try {
    const helper = new ExtRedditHelper({ fetchFn: page.fetchFn, referer: "" });
    const data = await helper.getVideoData(postId);

    expect(data?.url).toBe(videoUrl);
  } finally {
    page.restore();
  }
});

test("extension Reddit helper reads the legacy player's HLS URL", async () => {
  const videoUrl = "https://v.redd.it/example/HLSPlaylist.m3u8";
  const player = {
    dataset: { hlsUrl: videoUrl },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  } as HTMLElement;
  const page = setupRedditPage((selector) =>
    selector === "[data-hls-url]" ? player : null,
  );

  try {
    const helper = new ExtRedditHelper({
      fetchFn: page.fetchFn,
      referer: "",
      service: { host: VideoService.reddit, additionalData: "old" },
    });
    const data = await helper.getVideoData(postId);

    expect(data?.url).toBe(videoUrl);
    expect(page.requests).toEqual([]);
  } finally {
    page.restore();
  }
});
