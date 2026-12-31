import { evergreenURL } from "utils/environmentVariables";
import { getCredentialsForURL, getSafeHttpURL, getURLOrigin } from ".";

describe("getSafeHttpURL", () => {
  it.each(["javascript:alert(1)", "data:text/html,hi"])(
    "rejects unsafe URL %s",
    (url) => {
      expect(getSafeHttpURL(url)).toBe("");
    },
  );

  it("accepts HTTP(S) URLs and relative paths", () => {
    expect(getSafeHttpURL("https://logs.example.com/test.log")).toBe(
      "https://logs.example.com/test.log",
    );
    expect(getSafeHttpURL("http://logs.example.com/test.log")).toBe(
      "http://logs.example.com/test.log",
    );
    expect(getSafeHttpURL("relative-log-path")).toBe("relative-log-path");
  });
});

describe("getCredentialsForURL", () => {
  it("includes credentials only for configured origins", () => {
    const logOrigin = getURLOrigin("https://log-backend.example.com/logs");

    expect(getCredentialsForURL(window.location.origin)).toBe("include");
    if (evergreenURL) {
      expect(getCredentialsForURL(evergreenURL)).toBe("include");
    }
    expect(
      getCredentialsForURL(
        "https://log-backend.example.com/test.log",
        logOrigin,
      ),
    ).toBe("include");
    expect(getCredentialsForURL("https://logs.example.com/test.log")).toBe(
      "omit",
    );
  });
});
