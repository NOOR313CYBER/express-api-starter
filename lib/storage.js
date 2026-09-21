// The one thing that is not obvious about a hosted app: where to put files.
//
// The app directory is wiped and cloned again on every redeploy. /data is a
// volume that stays. Anything you want to keep goes there.

import fs from "node:fs";
import path from "node:path";

/** A writable directory: /data on FadeHost, ./data anywhere else. */
export function resolveDataDir(preferred = process.env.DATA_DIR) {
  const candidates = [preferred, "/data", path.resolve("data")].filter(Boolean);

  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.accessSync(dir, fs.constants.W_OK);
      return dir;
    } catch {
      // Try the next one.
    }
  }

  throw new Error(`No writable data directory. Tried: ${candidates.join(", ")}`);
}

export const dataDir = resolveDataDir();

const counterFile = path.join(dataDir, "visits.json");

/** How many visits have been counted so far. */
export function readCounter() {
  try {
    const value = JSON.parse(fs.readFileSync(counterFile, "utf8")).visits;
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

/** Count one more and return the new total. */
export function bumpCounter() {
  const visits = readCounter() + 1;

  // Write beside the file and rename, so a crash halfway through never leaves
  // a half-written file where a whole one used to be.
  const temporary = `${counterFile}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify({ visits }));
  fs.renameSync(temporary, counterFile);

  return visits;
}
