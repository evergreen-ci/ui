import { StreamedFetchOptions } from "@evg-ui/lib/utils/request/streamedFetch";
import { fetchLogFile } from ".";

describe("fetchLogFile", () => {
  const mockFetch = vi.fn();
  const mockAbortController = new AbortController();

  const options: StreamedFetchOptions = {
    abortController: mockAbortController,
  };
  const url = "https://example.com/test.log";

  beforeEach(() => {
    global.fetch = mockFetch;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should fetch the log file and return it as an array of strings", async () => {
    const readableStream = createReadableStream(["Hello\nWorld"]);

    const response = new Response(readableStream, { status: 200 });

    mockFetch.mockResolvedValue(response);

    const { result } = await fetchLogFile(url, options);

    expect(mockFetch).toHaveBeenCalledWith(url, {
      credentials: "omit",
      signal: options.abortController?.signal,
    });
    expect(result).toStrictEqual(["Hello", "World"]);
  });

  it("includes credentials for the Parsley origin", async () => {
    const response = new Response(createReadableStream(["Hello"]), {
      status: 200,
    });
    mockFetch.mockResolvedValue(response);

    await fetchLogFile(`${window.location.origin}/test.log`, options);

    expect(mockFetch).toHaveBeenCalledWith(
      `${window.location.origin}/test.log`,
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("includes credentials for the configured log URL origin", async () => {
    const response = new Response(createReadableStream(["Hello"]), {
      status: 200,
    });
    mockFetch.mockResolvedValue(response);

    await fetchLogFile(url, {
      ...options,
      logOrigin: "https://example.com",
    });

    expect(mockFetch).toHaveBeenCalledWith(
      url,
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("does not fetch an unsafe URL", async () => {
    await expect(fetchLogFile("javascript:alert(1)", options)).rejects.toThrow(
      "Log URL must use HTTP or HTTPS.",
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("should throw an error if the network response is not ok", async () => {
    const response = new Response(null, { status: 404 });

    mockFetch.mockResolvedValue(response);

    await expect(fetchLogFile(url, options)).rejects.toThrow(
      "Network response was not ok (404)",
    );
  });

  it("should throw an error if the network response has no body", async () => {
    const response = new Response(null, { status: 200 });

    mockFetch.mockResolvedValue(response);

    await expect(fetchLogFile(url, options)).rejects.toThrow(
      "Network response has no body",
    );
  });

  it("should call onProgress with the number of bytes received", async () => {
    const readableStream = createReadableStream(["Hello", " World"]);
    const response = new Response(readableStream, { status: 200 });

    mockFetch.mockResolvedValue(response);
    const mockOnProgress = vi.fn();
    await fetchLogFile(url, { ...options, onProgress: mockOnProgress });

    expect(mockOnProgress).toHaveBeenCalledTimes(2);
    expect(mockOnProgress).toHaveBeenCalledWith(5);
    expect(mockOnProgress).toHaveBeenCalledWith(6);
  });

  it("should ensure partial lines in chunks are not split and are returned as a single line", async () => {
    let readableStream = createReadableStream(["Hello W", "orld"]);
    let response = new Response(readableStream, { status: 200 });

    mockFetch.mockResolvedValue(response);

    let fetchLogFileResult = await fetchLogFile(url, options);

    expect(fetchLogFileResult.result).toStrictEqual(["Hello World"]);

    readableStream = createReadableStream([
      "Hello W",
      "orld!\n",
      "This is a test",
      "\nof the emergency broadcast system",
    ]);
    response = new Response(readableStream, { status: 200 });

    mockFetch.mockResolvedValue(response);

    fetchLogFileResult = await fetchLogFile(url, options);

    expect(fetchLogFileResult.result).toStrictEqual([
      "Hello World!",
      "This is a test",
      "of the emergency broadcast system",
    ]);
  });

  it("should call onIncompleteDownload if the log file is not fully downloaded", async () => {
    const readableStream = createReadableStream(["Hello", " W"]);
    const response = new Response(readableStream, { status: 200 });

    mockFetch.mockResolvedValue(response);
    const mockOnIncompleteDownload = vi.fn();
    const fetchLogFileResult = await fetchLogFile(url, {
      ...options,
      downloadSizeLimit: 4,
      onIncompleteDownload: mockOnIncompleteDownload,
    });

    expect(mockOnIncompleteDownload).toHaveBeenCalledWith("FILE_TOO_LARGE");
    expect(fetchLogFileResult.result).toStrictEqual(["Hello"]);
  });
});

const createReadableStream = (chunks: string[]) => {
  const encoder = new TextEncoder();
  const encodedChunks = chunks.map((chunk) => encoder.encode(chunk));
  const readableStream = new ReadableStream({
    start(controller) {
      encodedChunks.forEach((chunk) => controller.enqueue(chunk));
      controller.close();
    },
  });
  return readableStream;
};
