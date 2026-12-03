import { trimSeverity } from "@evg-ui/lib/utils/string/logs";
import { ansiToJiraColorMarkup } from "./ansiToJira";

interface FormattedLines {
  text: string;
  wasTransformed: boolean;
}

const escapeJiraBlockMacros = (text: string) =>
  text.replace(
    /\{(\/?)((?:noformat)|(?:code))(?=[\s}:])/gi,
    (_, slash, macro) => `{${slash}${macro[0]}\u200B${macro.slice(1)}`,
  );

const formatSelectedLines = (
  indices: number[],
  getLine: (lineNumber: number) => string | undefined,
  transformLine: (line: string) => string,
): FormattedLines => {
  let text = "";
  let wasTransformed = false;

  for (let position = 0; position < indices.length; position++) {
    const lineNumber = indices[position];
    const line = getLine(lineNumber);

    if (line === undefined) {
      break;
    }

    const transformedLine = transformLine(line);
    wasTransformed ||= transformedLine !== line;
    text += `${trimSeverity(transformedLine)}\n`;

    const nextLineNumber = indices[position + 1];
    if (nextLineNumber !== undefined && lineNumber + 1 !== nextLineNumber) {
      text += "...\n";
    }
  }

  return { text, wasTransformed };
};

/**
 * `getRawLines` constructs a string with the lines provided.
 * @param indices  - array of numbers representing the line indices you want to copy
 * @param getLine - function that retrieves the log text associated with a log line number
 * @returns formatted string
 */
export const getRawLines = (
  indices: number[],
  getLine: (lineNumber: number) => string | undefined,
) => formatSelectedLines(indices, getLine, (line) => line).text;

/**
 * `getJiraFormat` constructs a JIRA formatted string with the lines provided.
 * ANSI color codes are rewritten as JIRA color tags and other escape
 * sequences are stripped.
 * @param indices  - array of numbers representing the line indices you want to copy
 * @param getLine - function that retrieves the log text associated with a log line number
 * @returns formatted string that can be pasted into JIRA
 */
export const getJiraFormat = (
  indices: number[],
  getLine: (lineNumber: number) => string | undefined,
) => {
  if (indices.length === 0) {
    return "";
  }

  const { text, wasTransformed } = formatSelectedLines(
    indices,
    getLine,
    ansiToJiraColorMarkup,
  );
  const safeText = escapeJiraBlockMacros(text);

  // Jira does not render color macros inside a noformat block.
  return wasTransformed ? safeText : `{noformat}\n${safeText}{noformat}`;
};

/**
 * `stringIntersection` returns a boolean indicating if two strings have a full overlap
 * @param string1 - First string to compare
 * @param string2 - Second string to compare
 * @returns - Boolean indicating if string1 or string2 fit into the other.
 */
export const stringIntersection = (string1: string, string2: string) =>
  string1.includes(string2) || string2.includes(string1);

// shortenGithash and trimStringFromMiddle are now imported from @evg-ui/lib/utils/string

/**
 * `getBytesAsString` returns a string representation of the bytes
 * @param bytes - the number of bytes
 * @param decimals - the number of decimals to round to
 * @returns - a string representation of the bytes
 * @example getBytesAsString(1024) // "1 KB"
 * @example getBytesAsString(1024*1024, 0) // "1 MB"
 * @example getBytesAsString(1024*1024*1024, 0) // "1 GB"
 */
export const getBytesAsString = (bytes: number, decimals = 2) => {
  if (bytes === 0) return "0 Bytes";
  if (bytes === 1) return "1 Byte";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / k ** i).toFixed(dm))} ${sizes[i]}`;
};

/**
 * Determines if a given log line is a failing log line.
 * @param line - log line to evaluate
 * @param failingCommand - failing command that originates from TaskEndDetails
 * @returns true if line is the failing log line, false otherwise
 */
export const isFailingLine = (line: string, failingCommand: string) => {
  const failedExpression = `${failingCommand} failed`;
  const timeoutExpression = `${failingCommand} stopped early`;
  // The "Finished" command is matched when the task status is set to fail by the user.
  const finishedExpression = `Finished command ${failingCommand}`;
  return (
    line.includes(failedExpression) ||
    line.includes(timeoutExpression) ||
    line.includes(finishedExpression)
  );
};
