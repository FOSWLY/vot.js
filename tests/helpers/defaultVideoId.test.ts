import { expect, test } from "bun:test";
import { VideoService } from "../../packages/core/src/types/service";
import { getVideoID } from "../../packages/node/src/utils/videoData";

const pageUrl = "https://example.test/watch/demo?source=playwright#comments";

test("node BaseHelper uses the complete page URL by default", async () => {
  const { BaseHelper } = await import("../../packages/node/src/helpers/base");
  const helper = new BaseHelper();

  expect(await helper.getVideoId(new URL(pageUrl))).toBe(pageUrl);
});

test("extension BaseHelper uses the complete page URL by default", async () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const originalDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
  );
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location: new URL(pageUrl) },
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { referrer: "" },
  });

  try {
    const { BaseHelper } = await import("../../packages/ext/src/helpers/base");
    const helper = new BaseHelper({ referer: "" });

    expect(await helper.getVideoId(new URL(pageUrl))).toBe(pageUrl);
  } finally {
    if (originalWindow) {
      Object.defineProperty(globalThis, "window", originalWindow);
    } else {
      Reflect.deleteProperty(globalThis, "window");
    }
    if (originalDocument) {
      Object.defineProperty(globalThis, "document", originalDocument);
    } else {
      Reflect.deleteProperty(globalThis, "document");
    }
  }
});

test("custom parsers keep their site-specific IDs", async () => {
  const courseUrl = "https://example.test/course/intensiv-docker-2-0?lesson=3";
  const service = {
    host: VideoService.coursehunterLike,
    url: "https://example.test/course/",
    needExtraData: true,
  } as const;

  expect(await getVideoID(service, courseUrl)).toBe(
    "course/intensiv-docker-2-0?lesson=3",
  );
});
