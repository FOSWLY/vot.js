import { describe, expect, test } from "bun:test";
import ExtPatreonHelper from "../../packages/ext/src/helpers/patreon";
import NodePatreonHelper from "../../packages/node/src/helpers/patreon";

if (typeof window === "undefined") {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location: { origin: "https://www.patreon.com" } },
  });
}
if (typeof document === "undefined") {
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { referrer: "", querySelector: () => undefined },
  });
}

const postId = "66310078";
const postParams = new URLSearchParams({
  "fields[media]": "download_url,mimetype,size_bytes,file_name",
  "fields[post]":
    "comment_count,content,content_teaser_text,cleaned_teaser_text,embed,image,like_count,post_file,published_at,title,current_user_can_view",
  "fields[post_tag]": "value",
  "fields[user]": "full_name,url",
  "fields[campaign]": "url,name,patron_count",
  "json-api-use-default-includes": "false",
  include: "audio,user,user_defined_tags,campaign,attachments_media",
  "json-api-version": "1.0",
});
const postEndpoint = `https://www.patreon.com/api/posts/${postId}?${postParams.toString()}`;

const createFetch = (responses: Record<string, unknown>) => {
  const requests: { url: string; init?: RequestInit }[] = [];
  const fetchFn = async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    requests.push({ url, init });
    const response = responses[url];
    if (response === undefined) {
      throw new Error(`Unexpected request: ${url}`);
    }
    return Response.json(response);
  };
  return { fetchFn, requests };
};

describe.each([
  ["node", NodePatreonHelper],
  ["extension", ExtPatreonHelper],
])("Patreon %s helper", (_runtime, PatreonHelper) => {
  test("uses the authenticated post request and returns post_file URL", async () => {
    const expectedUrl = "https://stream.mux.com/example.m3u8";
    const { fetchFn, requests } = createFetch({
      [postEndpoint]: {
        data: {
          attributes: {
            content: "",
            post_file: { media_id: 123, url: expectedUrl },
          },
        },
      },
    });
    const helper = new PatreonHelper({
      fetchFn,
      referer: `https://www.patreon.com/posts/example-${postId}`,
      origin: "https://www.patreon.com",
    });

    const result = await helper.getVideoData(postId);

    expect(result).toEqual({ url: expectedUrl });
    expect(requests).toHaveLength(1);
    expect(requests[0].init?.credentials).toBe("include");
    expect(requests[0].init?.headers).toMatchObject({
      Accept: "application/json",
    });
  });

  test("resolves media URL when post_file URL is absent", async () => {
    const mediaEndpoint = "https://www.patreon.com/api/media/123";
    const expectedUrl = "https://stream.mux.com/private.m3u8";
    const { fetchFn, requests } = createFetch({
      [postEndpoint]: {
        data: {
          attributes: {
            content: null,
            content_json_string: JSON.stringify({ media_id: 123 }),
            post_file: null,
          },
        },
      },
      [mediaEndpoint]: {
        data: {
          attributes: {
            display: { viewer_playback_data: { url: expectedUrl } },
          },
        },
      },
    });
    const helper = new PatreonHelper({
      fetchFn,
      referer: "https://www.patreon.com/posts/example-66310078",
      origin: "https://www.patreon.com",
    });

    const result = await helper.getVideoData(postId);

    expect(result).toEqual({ url: expectedUrl });
    expect(requests.map((request) => request.url)).toEqual([
      postEndpoint,
      mediaEndpoint,
    ]);
  });

  test("uses an included media URL from the post response", async () => {
    const expectedUrl = "https://stream.mux.com/included.m3u8";
    const { fetchFn } = createFetch({
      [postEndpoint]: {
        data: { attributes: { content: "", post_file: null } },
        included: [
          {
            type: "media",
            attributes: { display: { url: expectedUrl } },
          },
        ],
      },
    });
    const helper = new PatreonHelper({
      fetchFn,
      referer: "https://www.patreon.com/posts/example-66310078",
      origin: "https://www.patreon.com",
    });

    expect(await helper.getVideoData(postId)).toEqual({ url: expectedUrl });
  });

  test("parses post IDs with and without a slug", async () => {
    const helper = new PatreonHelper({
      fetchFn: async () => Response.json({}),
      referer: "https://www.patreon.com/",
      origin: "https://www.patreon.com",
    });

    await expect(
      helper.getVideoId(
        new URL("https://www.patreon.com/posts/example-66310078"),
      ),
    ).resolves.toBe(postId);
    await expect(
      helper.getVideoId(new URL("https://www.patreon.com/posts/66310078")),
    ).resolves.toBe(postId);
  });
});
