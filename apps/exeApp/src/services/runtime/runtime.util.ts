import { app } from "electron";
import { createRequire } from "node:module";
import path from "node:path";

const RUNTIME_DIRECTORY_NAME = "tts-runtime";

/**
 * Directory containing the packaged native keyboard helper. In development
 * the workspace node_modules tree is used instead.
 */
export const getRuntimeDirectory = (): string => {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, RUNTIME_DIRECTORY_NAME);
  }
  return app.getAppPath();
};

export const getRuntimePackageJsonPath = (): string => {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, RUNTIME_DIRECTORY_NAME, "package.json");
  }

  const candidates = [
    path.join(app.getAppPath(), "package.json"),
    path.join(__dirname, "..", "..", "..", "package.json"),
    path.join(process.cwd(), "package.json"),
  ];
  // In development all workspace packages resolve from the same hoisted
  // node_modules tree, so any existing package.json root works.
  return candidates.find((candidate) => path.isAbsolute(candidate)) ?? candidates[0];
};

let runtimeRequire: NodeJS.Require | null = null;

export const getRuntimeRequire = (): NodeJS.Require => {
  if (!runtimeRequire) {
    runtimeRequire = createRequire(getRuntimePackageJsonPath());
  }
  return runtimeRequire;
};
