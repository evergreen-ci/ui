import { readFileSync, writeFileSync } from "node:fs";

const volumesPath = process.argv[2];
const now = Date.now();
const expiresNextWeek = new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString();
const volumes = readFileSync(volumesPath, "utf8").trimEnd().split("\n");

const updatedVolumes = volumes.map((line) => {
  const volume = JSON.parse(line);
  // Evergreen's cleanup job deletes expired, unattached volumes during the tests.
  if (
    !Object.hasOwn(volume, "host") &&
    Date.parse(volume.expiration?.$date) <= now
  ) {
    volume.expiration.$date = expiresNextWeek;
    return JSON.stringify(volume);
  }
  return line;
});

writeFileSync(volumesPath, updatedVolumes.join("\n") + "\n");
