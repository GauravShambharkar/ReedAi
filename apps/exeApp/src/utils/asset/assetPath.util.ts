import { app } from "electron";
import fs from "node:fs";
import path from "node:path";

const resolveExistingPath = (candidates: string[]): string => {
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return candidates[0];
};

/**
 * Resolves a static asset from `apps/exeApp/public` in development and from
 * Electron's resources directory when packaged (via `extraResource`).
 */
export const getAssetPath = (fileName: string): string => {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, fileName);
  }

  return resolveExistingPath([
    path.join(app.getAppPath(), "public", fileName),
    path.join(process.cwd(), "public", fileName),
  ]);
};
