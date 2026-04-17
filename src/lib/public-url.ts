const PRODUCTION_SITE_URL = "https://www.radroom.in";

export function getPublicBaseUrl(): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }

  return PRODUCTION_SITE_URL;
}

export function buildPublicUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return new URL(normalizedPath, `${getPublicBaseUrl()}/`).toString();
}
