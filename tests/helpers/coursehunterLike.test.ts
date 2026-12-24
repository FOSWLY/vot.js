import { expect, test } from "bun:test";
import type { FetchFunction } from "../../packages/core/src/types/providers/base";
import ExtCoursehunterLikeHelper from "../../packages/ext/src/helpers/coursehunterLike";
import NodeCoursehunterLikeHelper from "../../packages/node/src/helpers/coursehunterLike";

const origin = "https://coursehunter.net";
const videoId = "course/example?lesson=2";
const sourceUrl = `${origin}/api/v1/media/lesson/42/play?t=1`;
const lessons = [
  {
    duration: 10,
    file: `${origin}/lesson1.mp4`,
    id: "1",
    subtitle: "en",
    title: "First",
  },
  {
    duration: 20,
    file: "/api/v1/media/lesson/42/play?t=1",
    id: "2",
    subtitle: "en",
    title: "Second",
  },
];

const decodeProxyUrl = (url: string) => {
  const encodedUrl = new URL(url).searchParams.get("url");
  if (!encodedUrl) {
    throw new Error("Proxy URL does not contain a media URL");
  }

  return atob(encodedUrl);
};

const setExtensionGlobals = () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const previousDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
  );

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location: { origin } },
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: {
      querySelector(selector: string) {
        if (selector === 'input[name="course_id"]') {
          return undefined;
        }
        if (selector === "[data-course-id]") {
          return { dataset: { courseId: "7670" } };
        }
        return undefined;
      },
    },
  });

  return () => {
    if (previousWindow) {
      Object.defineProperty(globalThis, "window", previousWindow);
    } else {
      Reflect.deleteProperty(globalThis, "window");
    }
    if (previousDocument) {
      Object.defineProperty(globalThis, "document", previousDocument);
    } else {
      Reflect.deleteProperty(globalThis, "document");
    }
  };
};

test("node CoursehunterLike helper parses the current page and API contract", async () => {
  const requests: { url: string; init?: RequestInit }[] = [];
  const fetchFn: FetchFunction = async (input, init) => {
    const url = String(input);
    requests.push({ url, init });
    if (url === `${origin}/${videoId}`) {
      return new Response('<div data-course-id="7670"></div>');
    }
    if (url === `${origin}/api/v1/course/7670/lessons`) {
      return Response.json(lessons);
    }
    throw new Error(`Unexpected request: ${url}`);
  };

  const helper = new NodeCoursehunterLikeHelper({ fetchFn, origin });
  const result = await helper.getVideoData(videoId);

  expect(requests).toHaveLength(2);
  expect(requests[1]?.init?.headers).toEqual({ Referer: origin });
  expect(result?.duration).toBe(20);
  expect(result?.title).toBe("Second");
  expect(result?.url).toBeDefined();
  expect(decodeProxyUrl(result?.url ?? "")).toBe(sourceUrl);
});

test("extension CoursehunterLike helper reads data-course-id and resolves relative media", async () => {
  const restoreGlobals = setExtensionGlobals();
  const requests: string[] = [];
  try {
    const fetchFn: FetchFunction = async (input) => {
      const url = String(input);
      requests.push(url);
      if (url === `${origin}/api/v1/course/7670/lessons`) {
        return Response.json(lessons);
      }
      throw new Error(`Unexpected request: ${url}`);
    };

    const helper = new ExtCoursehunterLikeHelper({ fetchFn, origin });
    const result = await helper.getVideoData(videoId);

    expect(requests).toEqual([`${origin}/api/v1/course/7670/lessons`]);
    expect(result?.duration).toBe(20);
    expect(result?.title).toBe("Second");
    expect(result?.translationHelp?.[0]?.target).toBe("video_file_url");
    expect(decodeProxyUrl(result?.translationHelp?.[0]?.targetUrl ?? "")).toBe(
      sourceUrl,
    );
  } finally {
    restoreGlobals();
  }
});
