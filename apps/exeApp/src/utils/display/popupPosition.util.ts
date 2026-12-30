import { screen, type Display } from "electron";
import { POPUP_LAYOUT } from "../../features/player/data/player.data";
import type { BadgePosition } from "../../features/setup/types/setup.type";

interface PopupWindowSize {
  width: number;
  height: number;
}

export const getPopupDisplay = (): Display =>
  screen.getDisplayNearestPoint(screen.getCursorScreenPoint());

/**
 * Centers the floating badge horizontally on the display under the cursor.
 * Top placement sits at the work-area top with renderer padding (20px); bottom
 * placement anchors to the work-area bottom with 30px of clearance so the
 * badge stays above taskbar buttons. Callers pass the actual window bounds so
 * fractional DPI scaling cannot push the bottom placement past the work-area
 * edge.
 */
export const getPopupPosition = (
  badgePosition: BadgePosition,
  windowSize: PopupWindowSize = {
    width: POPUP_LAYOUT.windowWidthPx,
    height: POPUP_LAYOUT.windowHeightPx,
  },
  display: Display = getPopupDisplay()
): { x: number; y: number } => {
  const { workArea } = display;

  return {
    x: Math.round(workArea.x + (workArea.width - windowSize.width) / 2),
    y:
      badgePosition === "bottomCenter"
        ? workArea.y + workArea.height - windowSize.height
        : workArea.y,
  };
};
