import { expect, test } from "bun:test";
import TwitterHelper from "../../packages/ext/src/helpers/twitter";

test("Twitter helper resolves a status ID from a dynamically loaded feed item", async () => {
  const video = {
    closest(selector: string) {
      expect(selector).toBe('[role="article"], [data-testid="tweet"]');
      return {
        querySelector(query: string) {
          expect(query).toBe(
            'a.absolute.inset-0.pointer-events-none, a[role="link"][aria-label]',
          );
          return { href: "https://x.com/example/status/123456789" };
        },
      };
    },
  } as unknown as HTMLVideoElement;
  const helper = Object.create(TwitterHelper.prototype) as TwitterHelper;
  helper.video = video;

  const videoId = await helper.getVideoId(new URL("https://x.com/home"));

  expect(videoId).toBe("123456789");
});
