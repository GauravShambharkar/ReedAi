import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { MakerDeb } from '@electron-forge/maker-deb';
import { MakerRpm } from '@electron-forge/maker-rpm';
import { AutoUnpackNativesPlugin } from '@electron-forge/plugin-auto-unpack-natives';
import { WebpackPlugin } from '@electron-forge/plugin-webpack';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';
import fs from 'node:fs';
import path from 'node:path';

import { mainConfig } from './webpack.main.config';
import { rendererConfig } from './webpack.renderer.config';

const APP_ROOT = __dirname;
const WORKSPACE_ROOT = path.resolve(APP_ROOT, '../..');
const RUNTIME_STAGE_PARENT = path.join(APP_ROOT, '.forge-runtime');
const RUNTIME_STAGE_DIR = path.join(RUNTIME_STAGE_PARENT, 'tts-runtime');

const resolveInstalledPackageDir = (packageName: string): string => {
  const candidates = [
    path.join(WORKSPACE_ROOT, 'node_modules', packageName),
    path.join(APP_ROOT, 'node_modules', packageName),
  ];

  const found = candidates.find((candidate) =>
    fs.existsSync(path.join(candidate, 'package.json')),
  );

  if (!found) {
    throw new Error(
      `Packaging dependency "${packageName}" is missing. Run npm install at the repository root first.`,
    );
  }

  return found;
};

const copyPackage = (packageName: string, destinationRoot: string): void => {
  const source = resolveInstalledPackageDir(packageName);
  const destination = path.join(destinationRoot, packageName);
  fs.rmSync(destination, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.cpSync(source, destination, { recursive: true });
};

/**
 * Stages the native keyboard helper (libnut + its loader dependencies) into
 * resources/tts-runtime/node_modules so the packaged main process can load it
 * with createRequire outside app.asar. See src/services/runtime/runtime.util.ts.
 */
const stageKeyboardRuntime = (): string => {
  fs.rmSync(RUNTIME_STAGE_DIR, { recursive: true, force: true });
  fs.mkdirSync(RUNTIME_STAGE_DIR, { recursive: true });

  const nodeModulesRoot = path.join(RUNTIME_STAGE_DIR, 'node_modules');
  copyPackage('@nut-tree-fork/libnut-win32', nodeModulesRoot);
  copyPackage('bindings', nodeModulesRoot);
  copyPackage('file-uri-to-path', nodeModulesRoot);

  fs.writeFileSync(
    path.join(RUNTIME_STAGE_DIR, 'package.json'),
    JSON.stringify({ name: 'reedai-tts-runtime', private: true }, null, 2),
    'utf8',
  );

  return RUNTIME_STAGE_DIR;
};

const keyboardRuntimeResource = stageKeyboardRuntime();

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    name: 'ReedAi',
    executableName: 'ReedAi',
    icon: './public/appIcon.ico',
    extraResource: [
      './public/appIcon.png',
      './public/appIcon.ico',
      './public/reedAiTray.png',
      './src/services/kokoro/onnxWorker.mjs',
      keyboardRuntimeResource,
    ],
  },
  rebuildConfig: {},
  makers: [
    new MakerSquirrel({
      setupIcon: './public/appIcon.ico',
    }),
    new MakerZIP({}, ['darwin']),
    new MakerRpm({}),
    new MakerDeb({}),
  ],
  plugins: [
    new AutoUnpackNativesPlugin({}),
    new WebpackPlugin({
      mainConfig,
      // Development server header; packaged builds use the stricter CSP meta
      // tag (connect-src 'none') baked into the HTML by HtmlCspPlugin.
      devContentSecurityPolicy:
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob:; font-src 'self'; connect-src 'self' ws://localhost:* ws://127.0.0.1:*; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'",
      renderer: {
        config: rendererConfig,
        entryPoints: [
          {
            html: './src/index.html',
            js: './src/renderer.tsx',
            name: 'main_window',
            preload: {
              js: './src/preload.ts',
            },
          },
          {
            html: './src/popup.html',
            js: './src/popup.tsx',
            name: 'popup_window',
            preload: {
              js: './src/popupPreload.ts',
            },
          },
        ],
      },
    }),
    // Fuses are used to enable/disable various Electron functionality
    // at package time, before code signing the application
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};

export default config;
