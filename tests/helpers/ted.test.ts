import { describe, expect, test } from "bun:test";
import {
  tedMediaUrl,
  tedPlayerFromHtml,
  tedTalkSlug,
  tedVideoPayload,
} from "../../packages/shared/src/helpers/ted";

const nextDataHtml = `
<script id="__NEXT_DATA__" type="application/json">{"props":{"pageProps":{"videoData":{"duration":1148,"title":"Do schools kill creativity?","nativeLanguage":"en","canonical":"https://www.ted.com/talks/sir_ken_robinson_do_schools_kill_creativity","resources":{"hls":{"stream":"https://hls.ted.com/project_masters/1253/manifest.m3u8?intro_master_id=9294"},"h264":[{"bitrate":1200,"file":"https://py.tedcdn.com/high.mp4"},{"bitrate":450,"file":"https://py.tedcdn.com/low.mp4"}]}}}}}</script>
`;

const hlsOnlyHtml = `
<script id="__NEXT_DATA__" type="application/json">{"props":{"pageProps":{"videoData":{"duration":334,"title":"Direction","nativeLanguage":"en","canonical":"https://www.ted.com/talks/example_talk","resources":{"hls":{"stream":"https://hls.ted.com/project_masters/12092/manifest.m3u8"},"h264":[]}}}}}</script>
`;

const embedHtml = String.raw`\"duration\":1148,\"event\":\"TED2006\",\"resources\":{\"h264\":[{\"bitrate\":1200,\"file\":\"https://py.tedcdn.com/consus/talk.mp4\"}],\"hls\":{\"stream\":\"https://hls.ted.com/project_masters/1253/manifest.m3u8?intro_master_id=9294\"}}`;

describe("ted parser", () => {
  test("matches talk urls only", () => {
    expect(
      tedTalkSlug(
        new URL(
          "https://www.ted.com/talks/ken_robinson_says_schools_kill_creativity?language=ru",
        ),
      ),
    ).toBe("ken_robinson_says_schools_kill_creativity");
    expect(
      tedTalkSlug(
        new URL(
          "https://embed.ted.com/talks/ken_robinson_says_schools_kill_creativity",
        ),
      ),
    ).toBe("ken_robinson_says_schools_kill_creativity");
    expect(tedTalkSlug(new URL("https://www.ted.com/playlists/1"))).toBe(
      undefined,
    );
    expect(tedTalkSlug(new URL("https://ed.ted.com/lessons/example"))).toBe(
      undefined,
    );
  });

  test("prefers the smallest mp4", () => {
    const player = tedPlayerFromHtml(nextDataHtml);
    expect(tedMediaUrl(player ?? {})).toBe("https://py.tedcdn.com/low.mp4");
    expect(tedVideoPayload(player ?? {}, "ignored")?.url).toBe(
      "https://www.ted.com/talks/sir_ken_robinson_do_schools_kill_creativity",
    );
  });

  test("falls back to hls when h264 is empty", () => {
    expect(tedMediaUrl(tedPlayerFromHtml(hlsOnlyHtml) ?? {})).toBe(
      "https://hls.ted.com/project_masters/12092/manifest.m3u8",
    );
  });

  test("reads escaped embed payload", () => {
    const player = tedPlayerFromHtml(embedHtml);
    expect(tedMediaUrl(player ?? {})).toBe(
      "https://py.tedcdn.com/consus/talk.mp4",
    );
    expect(player?.duration).toBe(1148);
  });
});
