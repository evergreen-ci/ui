import { evergreenURL } from "utils/environmentVariables";

const parseHttpURL = (url?: string | null): URL | undefined => {
  if (!url?.trim()) {
    return undefined;
  }

  try {
    const parsedURL = new URL(url, window.location.origin);
    if (
      !["http:", "https:"].includes(parsedURL.protocol) ||
      !parsedURL.hostname ||
      parsedURL.username ||
      parsedURL.password
    ) {
      return undefined;
    }
    return parsedURL;
  } catch {
    return undefined;
  }
};

const getSafeHttpURL = (url?: string | null): string =>
  parseHttpURL(url) ? (url ?? "") : "";

const getURLOrigin = (url?: string | null): string =>
  parseHttpURL(url)?.origin ?? "";

const getCredentialsForURL = (
  url: string,
  logOrigin?: string,
): RequestCredentials => {
  const requestOrigin = getURLOrigin(url);
  if (!requestOrigin) {
    return "omit";
  }

  const trustedOrigins = [
    window.location.origin,
    getURLOrigin(evergreenURL),
    getURLOrigin(logOrigin),
  ];
  return trustedOrigins.includes(requestOrigin) ? "include" : "omit";
};

export { getCredentialsForURL, getSafeHttpURL, getURLOrigin };
