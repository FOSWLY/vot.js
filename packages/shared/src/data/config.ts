// This file is auto-generated.
// All comments and any code are deleted when the componentVersion is updated.
// Write comments in scripts/update-config.ts
import type { ConfigSchema } from "../types/data";
import type { LoggerLevel } from "../types/logger";

export default {
  host: "api.browser.yandex.ru",
  hostWorker: "vot-worker.toil.cc",
  mediaProxy: "media-proxy.toil.cc",
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 YaBrowser/26.12.0.0 Safari/537.36",
  componentVersion: "26.12.1.2556",
  chromiumVersion: "156.0.8078",
  secChUa:
    '"Not:A-Brand";v="8", "Chromium";v="156", "YaBrowser";v="26.12", "Yowser";v="2.5"',
  secChUaFullVersionList:
    '"Not:A-Brand";v="8.0.0.0", "Chromium";v="156.0.8078.2556", "YaBrowser";v="26.12.1.2556", "Yowser";v="2.5"',
  hmac: "bt8xH3VOlb4mqf0nqAibnDOoiPlXsisf",
  defaultDuration: 310,
  minChunkSize: 5295308,
  loggerLevel: 1 as LoggerLevel,
  version: "3.3.1",
} satisfies ConfigSchema;
