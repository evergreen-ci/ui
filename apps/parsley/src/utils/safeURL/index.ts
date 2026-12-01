import { evergreenURL } from "utils/environmentVariables";

const getSafeHttpURL = (url?: string | null): string => {
  if (!url?.trim()) {
    return "";
  }

  try {
    const parsedURL = new URL(url, window.location.origin);
    if (
      !["http:", "https:"].includes(parsedURL.protocol) ||
      !parsedURL.hostname ||
      parsedURL.username ||
      parsedURL.password
    ) {
      return "";
    }
    return url;
  } catch {
    return "";
  }
};

const getURLOrigin = (url?: string | null): string => {
  const safeURL = getSafeHttpURL(url);
  if (!safeURL) {
    return "";
  }

  try {
    return new URL(safeURL, window.location.origin).origin;
  } catch {
    return "";
  }
};

const getCredentialsForURL = (
  url: string,
  logOrigin?: string,
): RequestCredentials => {
  const safeURL = getSafeHttpURL(url);
  if (!safeURL) {
    return "omit";
  }

  try {
    const requestOrigin = new URL(safeURL, window.location.origin).origin;
    const trustedOrigins = [
      window.location.origin,
      getURLOrigin(evergreenURL),
      getURLOrigin(logOrigin),
    ];
    return trustedOrigins.includes(requestOrigin) ? "include" : "omit";
  } catch {
    return "omit";
  }
};

export { getCredentialsForURL, getSafeHttpURL, getURLOrigin };
