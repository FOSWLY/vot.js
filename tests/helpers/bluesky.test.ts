import { expect, test } from "bun:test";
import { VideoService } from "../../packages/core/src/types/service";
import sites from "../../packages/ext/src/data/sites";
import BlueskyHelper from "../../packages/ext/src/helpers/bluesky";
import { getFeedLinkUrl } from "../../packages/ext/src/utils/feed";

test("extension Bluesky service uses feed post containers", () => {
  const blueskySite = sites.find((site) => site.host === VideoService.bluesky);

  expect(blueskySite?.selector).toBe(
    '[data-testid^="feedItem-by-"], [data-testid^="postThreadItem-by-"]',
  );
  expect(blueskySite?.rawResult).toBe(true);
});

test("Bluesky helper resolves the post URL for a dynamically loaded feed item", async () => {
  const postHref = "/profile/example.bsky.social/post/3kexample";
  const video = {
    closest(selector: string) {
      expect(selector).toBe(
        '[data-testid^="feedItem-by-"], [data-testid^="postThreadItem-by-"]',
      );
      return {
        querySelector(query: string) {
          expect(query).toBe('a[href*="/post/"]');
          return {
            href: `https://bsky.app${postHref}`,
            getAttribute(name: string) {
              return name === "href" ? postHref : null;
            },
          };
        },
      };
    },
  } as unknown as HTMLVideoElement;
  const helper = Object.create(BlueskyHelper.prototype) as BlueskyHelper;
  helper.video = video;

  const videoId = await helper.getVideoId(
    new URL("https://bsky.app/profile/example"),
  );

  expect(videoId).toBe(`https://bsky.app${postHref}`);
});

test("feed URL helper returns undefined when a post link is absent", () => {
  const video = {
    closest() {
      return { querySelector: () => null };
    },
  } as unknown as HTMLVideoElement;

  expect(
    getFeedLinkUrl(
      video,
      '[data-testid^="feedItem-by-"]',
      "a[href]",
      new URL("https://bsky.app"),
    ),
  ).toBeUndefined();
});
