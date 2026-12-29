import type { BrowserWindow } from "electron";

/**
 * Applies Electron security hardening to a renderer window: no new windows,
 * no navigation away from the bundled entry URL, and no <webview> embedding.
 */
export const hardenWindowContents = (
  win: BrowserWindow,
  allowedUrl: string
): void => {
  const { webContents } = win;

  webContents.setWindowOpenHandler(() => ({ action: "deny" }));

  const blockUnexpectedNavigation = (
    event: Electron.Event,
    url: string
  ): void => {
    if (url !== allowedUrl) event.preventDefault();
  };

  webContents.on("will-navigate", blockUnexpectedNavigation);
  webContents.on("will-redirect", blockUnexpectedNavigation);
  webContents.on("will-attach-webview", (event) => {
    event.preventDefault();
  });
};
