import { expect, test } from "@playwright/test";
import { VideoService } from "../../packages/core/src/types/service";
import type { ServiceConf } from "../../packages/ext/src/types/service";
import { tmpdir } from "node:os";
import path from "node:path";

const pageUrl = "https://example.test/watch/demo?source=playwright#comments";
const videoId = "lesson-123";
const mediaUrl = `https://media.example.test/videos/${videoId}.mp4`;
const bundlePath = path.join(tmpdir(), "vot-js-playwright-ext.js");
const service = {
  host: VideoService.custom,
  url: "",
  needExtraData: true,
} as const satisfies ServiceConf;

test("extracts an ID and media data through a synthetic helper", async ({
  page,
}) => {
  await page.route("**/*", async (route) => {
    await route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html><body><div data-video-id="${videoId}"></div></body></html>`,
    });
  });
  await page.goto(pageUrl);
  await page.addScriptTag({ path: bundlePath });

  const data = await page.evaluate((config) => {
    const testWindow = window as Window & {
      __votExtTest: (service: ServiceConf) => Promise<unknown>;
    };
    return testWindow.__votExtTest(config);
  }, service);
  expect(data).toEqual({
    url: mediaUrl,
    videoId,
    host: VideoService.custom,
    duration: 42,
  });
});
