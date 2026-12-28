type Brand = {
  name: string;
  version: string;
  fullVersion: string;
};

// Ported from GenerateBrandVersionList, GetGreasedUserAgentBrandVersion
// and ShuffleBrandList (seed = major version):
// https://source.chromium.org/chromium/chromium/src/+/main:components/embedder_support/user_agent_utils.cc
const GREASE_CHARS = [" ", "(", ":", "-", ".", "/", ")", ";", "=", "?", "_"];
const GREASE_VERSIONS = ["8", "99", "24"];
// Destination index of each source brand for the given seed % 6.
const BRAND_DESTINATIONS = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];

// Added by Yandex after the shuffled list, so it always stays last.
const YOWSER_BRAND: Brand = {
  name: "Yowser",
  version: "2.5",
  fullVersion: "2.5",
};

function createGreaseBrand(seed: number): Brand {
  const version = GREASE_VERSIONS[seed % GREASE_VERSIONS.length];
  return {
    name: `Not${GREASE_CHARS[seed % GREASE_CHARS.length]}A${
      GREASE_CHARS[(seed + 1) % GREASE_CHARS.length]
    }Brand`,
    version,
    fullVersion: `${version}.0.0.0`,
  };
}

function shuffleBrands(brands: Brand[], seed: number) {
  const destinations = BRAND_DESTINATIONS[seed % BRAND_DESTINATIONS.length];
  const shuffled: Brand[] = [];
  brands.forEach((brand, index) => {
    shuffled[destinations[index]] = brand;
  });

  return shuffled;
}

function formatBrands(brands: Brand[], getVersion: (brand: Brand) => string) {
  return brands
    .map((brand) => `"${brand.name}";v="${getVersion(brand)}"`)
    .join(", ");
}

export function buildSecChHeaders(
  componentVersion: string,
  chromiumVersion: string,
) {
  const majorVersion = Number(chromiumVersion.split(".")[0]);
  const chromiumRevision = componentVersion.split(".").at(-1);
  const brands = shuffleBrands(
    [
      createGreaseBrand(majorVersion),
      {
        name: "Chromium",
        version: String(majorVersion),
        fullVersion: `${chromiumVersion}.${chromiumRevision}`,
      },
      {
        name: "YaBrowser",
        version: componentVersion.split(".").slice(0, 2).join("."),
        fullVersion: componentVersion,
      },
    ],
    majorVersion,
  ).concat(YOWSER_BRAND);

  return {
    secChUa: formatBrands(brands, (brand) => brand.version),
    secChUaFullVersionList: formatBrands(brands, (brand) => brand.fullVersion),
  };
}
