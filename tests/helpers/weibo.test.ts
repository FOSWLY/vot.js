import { expect, test } from "bun:test";
import { VideoService } from "../../packages/core/src/types/service";
import sites from "../../packages/ext/src/data/sites";
import WeiboHelper from "../../packages/ext/src/helpers/weibo";

test("extension Weibo service matches feed and post pages", () => {
  const weiboSite = sites.find((site) => site.host === VideoService.weibo);
  const weiboMatch = weiboSite?.match;

  if (typeof weiboMatch !== "function") {
    throw new Error("Weibo service must use a URL matcher");
  }

  expect(weiboMatch(new URL("https://weibo.com/"))).toBe(true);
  expect(weiboMatch(new URL("https://weibo.com/u/1234567890"))).toBe(true);
  expect(weiboMatch(new URL("https://weibo.com/7827771738/N4xlMvjhI"))).toBe(
    true,
  );
  expect(
    weiboMatch(
      new URL("https://video.weibo.com/show?fid=1034:4967272104787984"),
    ),
  ).toBe(true);
  expect(
    weiboMatch(
      new URL(
        "https://weibo.com/newlogin?url=https%3A%2F%2Fweibo.com%2F7827771738%2FN4xlMvjhI",
      ),
    ),
  ).toBe(true);
  expect(
    weiboMatch(
      new URL(
        "https://weibo.com/newlogin?tabtype=weibo&gid=102803&openLoginLayer=0&url=https://www.weibo.com/",
      ),
    ),
  ).toBe(true);
  expect(weiboMatch(new URL("https://weibo.com/settings"))).toBe(false);
  expect(weiboMatch(new URL("https://notweibo.com/"))).toBe(false);
  expect(weiboSite?.url).toBe("https://weibo.com/");
  expect(weiboSite?.selector).toContain(".woo-picture-slot");
  expect(weiboSite?.selector).toContain("[id^='vjs_video_']");
  expect(weiboSite?.selector).toContain("#playVideo");
  expect(weiboSite?.rawResult).toBeUndefined();
  expect(weiboSite?.needExtraData).toBeUndefined();
});

test("Weibo helper resolves the post URL for the current feed item", async () => {
  const postPath = "/5545934369/Rxs3fq089";
  const video = {
    closest(selector: string) {
      expect(selector).toBe(".wbpro-scroller-item");
      return {
        querySelector(query: string) {
          expect(query).toBe('a[class*="_time_"][href]');
          return {
            getAttribute(name: string) {
              return name === "href" ? postPath : null;
            },
          };
        },
      };
    },
  } as unknown as HTMLVideoElement;
  const helper = Object.create(WeiboHelper.prototype) as WeiboHelper;
  helper.video = video;

  const videoId = await helper.getVideoId(new URL("https://weibo.com/"));

  expect(videoId).toBe("5545934369/Rxs3fq089");
});

test("Weibo helper resolves the feed post after the login page wraps its home URL", async () => {
  const postPath = "/5545934369/Rxs3fq089";
  const video = {
    closest(selector: string) {
      expect(selector).toBe(".wbpro-scroller-item");
      return {
        querySelector(query: string) {
          expect(query).toBe('a[class*="_time_"][href]');
          return {
            getAttribute(name: string) {
              return name === "href" ? postPath : null;
            },
          };
        },
      };
    },
  } as unknown as HTMLVideoElement;
  const helper = Object.create(WeiboHelper.prototype) as WeiboHelper;
  helper.video = video;

  const videoId = await helper.getVideoId(
    new URL(
      "https://weibo.com/newlogin?tabtype=weibo&gid=102803&openLoginLayer=0&url=https://www.weibo.com/",
    ),
  );

  expect(videoId).toBe("5545934369/Rxs3fq089");
});

test("Weibo helper does not use the CDN media ID when the post link is missing", async () => {
  const video = {
    currentSrc:
      "https://f.video.weibocdn.com/example.mp4?media_id=5379625208184906",
    closest() {
      return null;
    },
  } as unknown as HTMLVideoElement;
  const helper = Object.create(WeiboHelper.prototype) as WeiboHelper;
  helper.video = video;

  const videoId = await helper.getVideoId(
    new URL(
      "https://weibo.com/newlogin?tabtype=weibo&gid=102803&openLoginLayer=0&url=https://www.weibo.com/",
    ),
  );

  expect(videoId).toBeUndefined();
});

test("Weibo helper builds a stable post URL from the feed post ID", async () => {
  const helper = Object.create(WeiboHelper.prototype) as WeiboHelper;
  helper.service = {
    host: VideoService.weibo,
    url: "https://weibo.com/",
  };

  const videoId = await helper.getVideoId(
    new URL("https://weibo.com/5169518184/4885225412820481"),
  );

  if (!videoId) {
    throw new Error("Weibo post URL was not resolved");
  }

  expect(helper.returnBaseData(videoId)?.url).toBe(
    "https://weibo.com/5169518184/4885225412820481",
  );
});

test("Weibo helper keeps direct video.weibo.com URLs", async () => {
  const helper = Object.create(WeiboHelper.prototype) as WeiboHelper;

  const videoId = await helper.getVideoId(
    new URL("https://video.weibo.com/show?fid=1034:4967272104787984"),
  );

  expect(videoId).toBe("tv/show/1034:4967272104787984");
});

test("Weibo helper ignores feed links to other sites", async () => {
  const video = {
    closest() {
      return {
        querySelector() {
          return { getAttribute: () => "https://example.com/video/123" };
        },
      };
    },
  } as unknown as HTMLVideoElement;
  const helper = Object.create(WeiboHelper.prototype) as WeiboHelper;
  helper.video = video;

  const videoId = await helper.getVideoId(new URL("https://weibo.com/"));

  expect(videoId).toBeUndefined();
});

test("Weibo helper keeps direct video page URLs", async () => {
  const helper = Object.create(WeiboHelper.prototype) as WeiboHelper;

  const videoId = await helper.getVideoId(
    new URL("https://weibo.com/7827771738/N4xlMvjhI"),
  );

  expect(videoId).toBe("7827771738/N4xlMvjhI");
});

test("Weibo helper resolves the video URL wrapped by the login page", async () => {
  const helper = Object.create(WeiboHelper.prototype) as WeiboHelper;

  const videoId = await helper.getVideoId(
    new URL(
      "https://weibo.com/newlogin?url=https%3A%2F%2Fweibo.com%2F7827771738%2FN4xlMvjhI",
    ),
  );

  expect(videoId).toBe("7827771738/N4xlMvjhI");
});
