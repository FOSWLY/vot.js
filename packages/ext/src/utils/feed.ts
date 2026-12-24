export function getFeedLink(
  video: HTMLVideoElement | undefined,
  containerSelector: string,
  linkSelector: string,
): HTMLAnchorElement | undefined {
  return (
    video
      ?.closest<HTMLElement>(containerSelector)
      ?.querySelector<HTMLAnchorElement>(linkSelector) ?? undefined
  );
}

export function getFeedLinkUrl(
  video: HTMLVideoElement | undefined,
  containerSelector: string,
  linkSelector: string,
  baseUrl: URL,
): string | undefined {
  const href = getFeedLink(
    video,
    containerSelector,
    linkSelector,
  )?.getAttribute("href");
  if (!href) {
    return undefined;
  }

  try {
    return new URL(href, baseUrl).href;
  } catch {
    return undefined;
  }
}
