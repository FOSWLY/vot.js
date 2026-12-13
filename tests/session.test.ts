import { expect, mock, spyOn, test } from "bun:test";

import {
  YandexSessionRequest,
  YandexSessionResponse,
} from "@vot.js/shared/protos";
import { VOTJSError } from "../packages/core/src/client";
import { YandexProvider } from "../packages/core/src/providers/yandex";
import ExtensionClient from "../packages/ext/src/client";

const moduleName = "video-translation";
const raw = { secretKey: "fixture", uuid: "test", expires: 3600 };

test("the full TTL starts at receipt, including a fractional second", async () => {
  let now = 1_700_000_000_750;
  const clock = spyOn(Date, "now").mockImplementation(() => now);
  try {
    const provider = new YandexProvider();
    provider.createSession = async () => {
      now += 5000;
      return raw;
    };
    const session = await provider.getSession(moduleName);
    const received = now;
    now += 1_800_000;
    expect(await provider.getSession(moduleName)).toBe(session);
    expect(session.timestamp).toBe(received / 1000);
    now += 1_799_999;
    expect(await provider.getSession(moduleName)).toBe(session);
    now += 1;
    expect(await provider.getSession(moduleName)).not.toBe(session);
  } finally {
    clock.mockRestore();
  }
});

test("extension calls share one creation per module; new clients are isolated", async () => {
  const fetchFn = mock(
    async () => new Response(YandexSessionResponse.encode(raw).finish()),
  );
  const { provider } = new ExtensionClient({ fetchFn });
  const [a, b, c] = await Promise.all([
    provider.getSession(moduleName),
    provider.getSession(moduleName),
    provider.getSession("neuroapi"),
  ]);
  expect(fetchFn).toHaveBeenCalledTimes(2);
  expect(a).toBe(b);
  expect(a).not.toBe(c);
  const next = new ExtensionClient({ fetchFn }).provider;
  expect(next.sessions).toEqual({});
  next.sessions = structuredClone(provider.sessions);
  expect(await next.getSession(moduleName)).toEqual(a);
  expect(fetchFn).toHaveBeenCalledTimes(2);
  delete next.sessions[moduleName];
  await next.getSession(moduleName);
  expect(fetchFn).toHaveBeenCalledTimes(3);
  expect(await provider.getSession(moduleName)).toBe(a);
  expect(await next.getSession("neuroapi")).toEqual(c);
  expect(fetchFn).toHaveBeenCalledTimes(3);
});

test("failed refresh is shared, then retried once", async () => {
  const provider = new YandexProvider();
  provider.sessions[moduleName] = { ...raw, timestamp: 1 };
  const create = mock(async () => raw).mockRejectedValueOnce(
    new Error("offline"),
  );
  provider.createSession = create;
  const get = () => provider.getSession(moduleName);
  const results = await Promise.allSettled([get(), get()]);
  expect(results.map((r) => r.status)).toEqual(["rejected", "rejected"]);
  const [a, b] = await Promise.all([get(), get()]);
  expect(a).toBe(b);
  expect(create).toHaveBeenCalledTimes(2);
});

test("a late response does not overwrite a valid session restored while waiting", async () => {
  const provider = new YandexProvider();
  provider.createSession = async () => raw;
  const pending = provider.getSession(moduleName);
  const restored = { ...raw, uuid: "restored", timestamp: Date.now() / 1000 };
  provider.sessions[moduleName] = restored;
  expect(await pending).toBe(restored);
  expect(provider.sessions[moduleName]).toBe(restored);
});

test("cached entries need both identifiers and a numeric lifetime", async () => {
  for (const invalid of [
    { secretKey: "" },
    { uuid: "" },
    { expires: "3600" },
    { timestamp: "1700000000" },
    { timestamp: Date.now() },
  ]) {
    const provider = new YandexProvider();
    provider.sessions[moduleName] = JSON.parse(
      JSON.stringify({ ...raw, timestamp: Date.now() / 1000, ...invalid }),
    );
    const create = mock(async () => raw);
    provider.createSession = create;
    await provider.getSession(moduleName);
    expect(create).toHaveBeenCalledTimes(1);
  }
});

for (const [reason, bytes] of [
  ["missing key", [16, 1]],
  ["missing lifetime", [10, 1, 97]],
  [
    "negative lifetime",
    Array.from(YandexSessionResponse.encode({ ...raw, expires: -1 }).finish()),
  ],
  ["truncated data", [10, 5, 97]],
] as const) {
  test(`invalid session response: ${reason}`, async () => {
    const provider = new YandexProvider({
      fetchFn: async () => new Response(new Uint8Array(bytes)),
    });
    await expect(provider.getSession(moduleName)).rejects.toBeInstanceOf(
      VOTJSError,
    );
    expect(provider.sessions[moduleName]).toBeUndefined();
  });
}

test("session wire fields and non-hour TTL round trip through the provider", async () => {
  let body: Blob | undefined;
  const provider = new YandexProvider({
    fetchFn: async (_, options) => {
      body = options?.body as Blob;
      return new Response(new Uint8Array([10, 1, 97, 16, 90]));
    },
  });
  const session = await provider.getSession(moduleName);
  expect(session).toMatchObject({ secretKey: "a", expires: 90 });
  expect(
    YandexSessionRequest.decode(new Uint8Array(await body!.arrayBuffer())),
  ).toEqual({ uuid: session.uuid, module: moduleName });
});
