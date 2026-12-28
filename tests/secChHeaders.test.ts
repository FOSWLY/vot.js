import { expect, test } from "bun:test";

import config from "../packages/shared/src/data/config";
import { browserSecHeaders } from "../packages/shared/src/secure";
import { buildSecChHeaders } from "../scripts/sec-ch-headers";

// Expected values are the sec-ch-ua headers Yandex Browser shipped with these
// chromium majors (sec-ch-ua bumps: 9f7220c4, 25af0d40).
const historicalCases = [
  {
    name: "chromium 150",
    componentVersion: "26.6.1.100",
    chromiumVersion: "150.0.7871",
    secChUa:
      '"Not;A=Brand";v="8", "Chromium";v="150", "YaBrowser";v="26.6", "Yowser";v="2.5"',
    secChUaFullVersionList:
      '"Not;A=Brand";v="8.0.0.0", "Chromium";v="150.0.7871.100", "YaBrowser";v="26.6.1.100", "Yowser";v="2.5"',
  },
  {
    name: "chromium 152",
    componentVersion: "26.6.1.100",
    chromiumVersion: "152.0.7977",
    secChUa:
      '"Chromium";v="152", "Not?A_Brand";v="24", "YaBrowser";v="26.6", "Yowser";v="2.5"',
    secChUaFullVersionList:
      '"Chromium";v="152.0.7977.100", "Not?A_Brand";v="24.0.0.0", "YaBrowser";v="26.6.1.100", "Yowser";v="2.5"',
  },
  {
    name: "chromium 154",
    componentVersion: "26.6.1.100",
    chromiumVersion: "154.0.8037",
    secChUa:
      '"Chromium";v="154", "YaBrowser";v="26.6", "Not A(Brand";v="99", "Yowser";v="2.5"',
    secChUaFullVersionList:
      '"Chromium";v="154.0.8037.100", "YaBrowser";v="26.6.1.100", "Not A(Brand";v="99.0.0.0", "Yowser";v="2.5"',
  },
  {
    name: "chromium 156",
    componentVersion: "26.12.1.2556",
    chromiumVersion: "156.0.8078",
    secChUa:
      '"Not:A-Brand";v="8", "Chromium";v="156", "YaBrowser";v="26.12", "Yowser";v="2.5"',
    secChUaFullVersionList:
      '"Not:A-Brand";v="8.0.0.0", "Chromium";v="156.0.8078.2556", "YaBrowser";v="26.12.1.2556", "Yowser";v="2.5"',
  },
];

test.each(historicalCases)(
  "generates the $name brand list",
  ({ componentVersion, chromiumVersion, secChUa, secChUaFullVersionList }) => {
    expect(buildSecChHeaders(componentVersion, chromiumVersion)).toEqual({
      secChUa,
      secChUaFullVersionList,
    });
  },
);

test("config keeps sec-ch-ua values in sync with the browser versions", () => {
  expect(
    buildSecChHeaders(config.componentVersion, config.chromiumVersion),
  ).toEqual({
    secChUa: config.secChUa,
    secChUaFullVersionList: config.secChUaFullVersionList,
  });
});

test("secure headers are taken from config", () => {
  expect(browserSecHeaders["sec-ch-ua"]).toBe(config.secChUa);
  expect(browserSecHeaders["sec-ch-ua-full-version-list"]).toBe(
    config.secChUaFullVersionList,
  );
});

test("brand list is shuffled by the engine major, not copied from yandex", () => {
  const orders = Array.from({ length: 6 }, (_, seed) => {
    const { secChUa } = buildSecChHeaders("26.6.1.100", `${150 + seed}.0.7871`);
    return secChUa.slice(0, secChUa.indexOf(";v="));
  });

  expect(orders).toEqual([
    '"Not;A=Brand"',
    '"Not=A?Brand"',
    '"Chromium"',
    '"YaBrowser"',
    '"Chromium"',
    '"YaBrowser"',
  ]);
});

test("short minor version is not truncated", () => {
  const { secChUa, secChUaFullVersionList } = buildSecChHeaders(
    "27.1.0.4000",
    "157.0.8142",
  );

  expect(secChUa).toContain('"YaBrowser";v="27.1"');
  expect(secChUaFullVersionList).toContain('"YaBrowser";v="27.1.0.4000"');
  expect(secChUaFullVersionList).toContain('"Chromium";v="157.0.8142.4000"');
});
