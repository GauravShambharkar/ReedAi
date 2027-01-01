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

const copyPackageTree = (
  packageName: string,
  destinationRoot: string,
  visited = new Set<string>(),
): void => {
  if (visited.has(packageName) || packageName.startsWith('@types/')) {
    return;
  }
  visited.add(packageName);

  let source: string;
  try {
    source = resolveInstalledPackageDir(packageName);
  } catch {
    return;
  }

  copyPackage(packageName, destinationRoot);

  try {
    const pkgJson = JSON.parse(
      fs.readFileSync(path.join(source, 'package.json'), 'utf8'),
    ) as { dependencies?: Record<string, string>; optionalDependencies?: Record<string, string> };

    for (const dep of Object.keys(pkgJson.dependencies ?? {})) {
      copyPackageTree(dep, destinationRoot, visited);
    }
    for (const dep of Object.keys(pkgJson.optionalDependencies ?? {})) {
      copyPackageTree(dep, destinationRoot, visited);
    }
  } catch {
    // Ignore malformed package.json
  }
};

const ONNX_RUNTIME_STAGE_DIR = path.join(RUNTIME_STAGE_PARENT, 'onnx-runtime');

/**
 * Stages onnxWorker.mjs alongside kokoro-js, @huggingface/transformers, and
 * onnxruntime-node in resources/onnx-runtime so utilityProcess.fork() can
 * resolve ESM imports outside app.asar in packaged builds.
 */
const stageOnnxRuntime = (): string => {
  fs.rmSync(ONNX_RUNTIME_STAGE_DIR, { recursive: true, force: true });
  fs.mkdirSync(ONNX_RUNTIME_STAGE_DIR, { recursive: true });

  const nodeModulesRoot = path.join(ONNX_RUNTIME_STAGE_DIR, 'node_modules');
  const visited = new Set<string>();
  copyPackageTree('kokoro-js', nodeModulesRoot, visited);
  copyPackageTree('@huggingface/transformers', nodeModulesRoot, visited);
  copyPackageTree('onnxruntime-node', nodeModulesRoot, visited);

  // Prune non-win32/x64 onnxruntime-node prebuilds and browser-only .wasm files.
  const ortBinDir = path.join(nodeModulesRoot, 'onnxruntime-node', 'bin', 'napi-v3');
  if (fs.existsSync(ortBinDir)) {
    for (const platformDir of fs.readdirSync(ortBinDir)) {
      if (platformDir !== 'win32') {
        fs.rmSync(path.join(ortBinDir, platformDir), { recursive: true, force: true });
      }
    }
    const winDir = path.join(ortBinDir, 'win32');
    if (fs.existsSync(winDir)) {
      for (const archDir of fs.readdirSync(winDir)) {
        if (archDir !== 'x64') {
          fs.rmSync(path.join(winDir, archDir), { recursive: true, force: true });
        }
      }
      const x64Dir = path.join(winDir, 'x64');
      if (fs.existsSync(x64Dir)) {
        for (const file of fs.readdirSync(x64Dir)) {
          if (file.includes('cuda') || file.includes('tensorrt')) {
            fs.rmSync(path.join(x64Dir, file), { force: true });
          }
        }
      }
    }
  }

  fs.rmSync(path.join(nodeModulesRoot, 'kokoro-js', 'node_modules'), {
    recursive: true,
    force: true,
  });

  const transformersDistDir = path.join(nodeModulesRoot, '@huggingface', 'transformers', 'dist');
  if (fs.existsSync(transformersDistDir)) {
    for (const file of fs.readdirSync(transformersDistDir)) {
      if (file.endsWith('.wasm')) {
        fs.rmSync(path.join(transformersDistDir, file), { force: true });
      }
    }
  }

  fs.copyFileSync(
    path.join(APP_ROOT, 'src', 'services', 'kokoro', 'onnxWorker.mjs'),
    path.join(ONNX_RUNTIME_STAGE_DIR, 'onnxWorker.mjs'),
  );
  fs.copyFileSync(
    path.join(APP_ROOT, 'src', 'services', 'translation', 'translationWorker.mjs'),
    path.join(ONNX_RUNTIME_STAGE_DIR, 'translationWorker.mjs'),
  );

  return ONNX_RUNTIME_STAGE_DIR;
};

const onnxRuntimeResource = stageOnnxRuntime();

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
      './python/translation',
      onnxRuntimeResource,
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
          {
            html: './src/translation.html',
            js: './src/translation.tsx',
            name: 'translation_window',
            preload: {
              js: './src/translationPreload.ts',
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
