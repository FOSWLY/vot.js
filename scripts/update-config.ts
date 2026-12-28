import path from "node:path";
import crypto from "node:crypto";
import { format } from "oxfmt";

import { parseFromString } from "dom-parser";

import { version } from "../package.json";
import config from "../packages/shared/src/data/config";

import { buildSecChHeaders } from "./sec-ch-headers";

const CONFIG_PATH = "/packages/shared/src/data/config.ts";
const ROOT_PATH = path.join(__dirname, "..");
const CONFIG_ABS_PATH = path.join(ROOT_PATH, CONFIG_PATH);
const OXFMT_CONFIG_PATH = path.join(ROOT_PATH, ".oxfmtrc.json");
const CACHE_PATH = path.join(ROOT_PATH, ".yabrover_cache");
const MAX_CACHE_AGE = 10 * 60 * 1000; // 10 minutes
const CHROMIUM_INFO_RANGE_BYTES = 1024 * 1024;

type CachedData = {
  version: string;
  downloadUrl: string;
  timestamp: number;
};

type YandexVersionData = {
  version: string;
  downloadUrl: string | null;
};

async function rewriteConfig(data: typeof config) {
  const formatResult = await format(
    CONFIG_ABS_PATH,
    `
    // This file is auto-generated.
    // All comments and any code are deleted when the componentVersion is updated.
    // Write comments in scripts/update-config.ts
    import type { ConfigSchema } from "../types/data";
    import type { LoggerLevel } from "../types/logger";

    export default ${JSON.stringify(data, null, 2).replace(`"loggerLevel": ${data.loggerLevel}`, `"loggerLevel": ${data.loggerLevel} as LoggerLevel`)} satisfies ConfigSchema`,
    // format() doesn't discover config files, so the repo options are passed explicitly
    await Bun.file(OXFMT_CONFIG_PATH).json(),
  );

  await Bun.write(CONFIG_ABS_PATH, formatResult.code);

  console.log("Successfully rewrited config");
}

async function fetchYandexRSSVersion(
  currentVersion: string,
): Promise<YandexVersionData> {
  const urlParams = new URLSearchParams({
    version: currentVersion,
    custo: "yes",
    manual: "yes",
    uid: crypto.randomUUID().toUpperCase(),
    os_arch: "x86_64",
  }).toString();
  const url = `https://api.browser.yandex.ru/update-info/browser/yandex/win-yandex.rss?${urlParams}`;
  console.log(`Fetching Yandex version info from "${url}"`);
  const res = await fetch(url, { headers: { "User-Agent": config.userAgent } });

  let content = await res.text();
  if (!content.startsWith("<?xml")) {
    console.error("Yandex returned an invalid XML!");
    return { version: currentVersion, downloadUrl: null };
  }

  // remove 1st selfclosed xml tag
  content = content.split("\n").slice(1).join("\n");

  const versionData = parseFromString(content);
  const versions = versionData.getElementsByTagName("version:version");
  const guid = versionData.getElementsByTagName("guid");
  return {
    version: versions?.[0]?.textContent || version,
    downloadUrl: guid?.[0]?.textContent ?? null,
  };
}

async function readCachedYandexVersion() {
  const file = Bun.file(CACHE_PATH);
  if (!(await file.exists())) {
    return null;
  }

  try {
    const content = (await file.json()) as CachedData;
    if (content.timestamp + MAX_CACHE_AGE < Date.now()) {
      console.log("Cached Yandex version is expired, fetching new version...");
      return null;
    }

    if (!content.version || !content.downloadUrl) {
      console.error(
        "Cached Yandex version is invalid, fetching new version...",
      );
      return null;
    }

    return content;
  } catch (err) {
    console.error("Failed to read cached Yandex version:", err);
  }

  return null;
}

async function saveCachedYandexVersion(
  version: string,
  downloadUrl: string | null,
) {
  const file = Bun.file(CACHE_PATH);
  const data: CachedData = {
    version,
    downloadUrl: downloadUrl ?? "",
    timestamp: Date.now(),
  };

  try {
    await Bun.write(file, JSON.stringify(data, null, 2));
    console.log(`Saved Yandex version "${version}" to cache`);
  } catch (err) {
    console.error("Failed to save cached Yandex version:", err);
  }
}

function isNewerVersion(newVersion: string, currentVersion: string) {
  const next = newVersion.split(".");
  const current = currentVersion.split(".");
  if (next.length !== current.length) {
    return false;
  }

  for (let i = 0; i < next.length; i++) {
    const nextPart = Number(next[i]);
    const currentPart = Number(current[i]);
    if (!Number.isInteger(nextPart) || !Number.isInteger(currentPart)) {
      return false;
    }

    if (nextPart !== currentPart) {
      return nextPart > currentPart;
    }
  }

  return false;
}

async function fetchChromiumVersion(downloadUrl: string | null) {
  if (!downloadUrl) {
    console.error("Yandex installer URL is missing");
    return null;
  }

  console.log(`Fetching Chromium version info from "${downloadUrl}"`);
  try {
    const res = await fetch(downloadUrl, {
      headers: {
        Range: `bytes=-${CHROMIUM_INFO_RANGE_BYTES}`,
        "User-Agent": config.userAgent,
      },
    });
    if (!res.ok) {
      console.error(`Failed to fetch Yandex installer: ${res.status}`);
      return null;
    }

    if (res.status !== 206) {
      console.error(`Expected partial Yandex installer, got ${res.status}`);
      await res.body?.cancel();
      return null;
    }

    const data = Buffer.from(await res.arrayBuffer());
    const key = Buffer.from("ProductChromiumVersion", "utf16le");
    const keyIndex = data.indexOf(key);
    if (keyIndex === -1) {
      console.error("Failed to find Chromium version in Yandex installer");
      return null;
    }

    const value = data.subarray(keyIndex + key.length).toString("utf16le");
    const match = value.match(/^\0*(\d+\.\d+\.\d+(?:\.\d+)?)/);
    if (!match) {
      console.error("Failed to parse Chromium version from Yandex installer");
      return null;
    }

    return match[1];
  } catch (err) {
    console.error("Failed to fetch Yandex installer:", err);
    return null;
  }
}

function buildUserAgent(componentVersion: string, chromiumVersion: string) {
  const [yaMajor, yaMinor] = componentVersion.split(".");
  const chromiumMajor = chromiumVersion.split(".")[0];
  return `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromiumMajor}.0.0.0 YaBrowser/${yaMajor}.${yaMinor}.0.0 Safari/537.36`;
}

async function getActualVersion(
  currentVersion: string,
): Promise<YandexVersionData> {
  const cachedData = await readCachedYandexVersion();
  if (cachedData) {
    console.log(`Using cached Yandex version: "${cachedData.version}"`);
    return {
      version: cachedData.version,
      downloadUrl: cachedData.downloadUrl,
    };
  }

  const newData = await fetchYandexRSSVersion(currentVersion);
  await saveCachedYandexVersion(newData.version, newData.downloadUrl);
  const isSame = currentVersion === newData.version;
  if (isSame) {
    console.log(`Yandex version is up-to-date: "${newData.version}"`);
    return newData;
  }

  console.log(
    `Old version: "${currentVersion}" | New version: "${newData.version}"`,
  );

  const isNewer = isNewerVersion(newData.version, currentVersion);
  if (!isNewer) {
    console.error(
      `Yandex returned old component version "${newData.version}"!`,
    );
    return { version: currentVersion, downloadUrl: null };
  }

  return newData;
}

const yaVersionData = await getActualVersion(config.componentVersion);
const yaActualVersion = yaVersionData.version;
const isComponentVersionUpdated = yaActualVersion !== config.componentVersion;
config.componentVersion = yaActualVersion;

if (isComponentVersionUpdated) {
  const productChromiumVersion = await fetchChromiumVersion(
    yaVersionData.downloadUrl,
  );
  if (productChromiumVersion) {
    const chromiumVersion = productChromiumVersion
      .split(".")
      .slice(0, 3)
      .join(".");
    if (chromiumVersion !== config.chromiumVersion) {
      console.log(`Updating chromiumVersion to: ${chromiumVersion}`);
      config.chromiumVersion = chromiumVersion;
    }
  }
}

const userAgent = buildUserAgent(yaActualVersion, config.chromiumVersion);
if (userAgent !== config.userAgent) {
  console.log(`Updating userAgent to: "${userAgent}"`);
  config.userAgent = userAgent;
}

const { secChUa, secChUaFullVersionList } = buildSecChHeaders(
  yaActualVersion,
  config.chromiumVersion,
);
if (secChUa !== config.secChUa) {
  console.log(`Updating sec-ch-ua to: "${secChUa}"`);
  config.secChUa = secChUa;
}

if (secChUaFullVersionList !== config.secChUaFullVersionList) {
  console.log(
    `Updating sec-ch-ua-full-version-list to: "${secChUaFullVersionList}"`,
  );
  config.secChUaFullVersionList = secChUaFullVersionList;
}

config.version = version;
await rewriteConfig(config);
