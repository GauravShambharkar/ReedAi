import { Menu, Tray, nativeImage } from "electron";
import { getAssetPath } from "../../utils/asset/assetPath.util";
import { focusMainWindow } from "../window/window.service";

let tray: Tray | null = null;

export const createTray = (
  onQuit: () => void,
  onSpeak?: () => void
): Tray => {
  if (tray && !tray.isDestroyed()) return tray;

  const icon = nativeImage.createFromPath(
    getAssetPath(process.platform === "win32" ? "appIcon.ico" : "reedAiTray.png")
  );
  const nextTray = new Tray(icon);
  nextTray.setToolTip("ReedAi");

  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Open ReedAi",
      click: () => focusMainWindow(),
    },
    ...(onSpeak
      ? [
          { type: "separator" as const },
          {
            label: "Speak selected text",
            click: () => onSpeak(),
          },
        ]
      : []),
    { type: "separator" },
    {
      label: "Quit ReedAi",
      click: () => onQuit(),
    },
  ]);

  nextTray.setContextMenu(contextMenu);
  nextTray.on("click", () => focusMainWindow());
  nextTray.on("double-click", () => focusMainWindow());

  tray = nextTray;
  return nextTray;
};

export const destroyTray = (): void => {
  if (tray && !tray.isDestroyed()) {
    tray.destroy();
  }
  tray = null;
};
