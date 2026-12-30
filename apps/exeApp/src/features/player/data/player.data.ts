export const POPUP_AUTO_HIDE_DELAY_MS = 1_500;
export const POPUP_ERROR_AUTO_HIDE_DELAY_MS = 5_000;

export const POPUP_LAYOUT = {
  /** Distance from the active display's top work-area edge to the badge. */
  topEdgeOffsetPx: 20,
  /** Total distance from the active display's bottom work-area edge to the badge. */
  bottomEdgeOffsetPx: 30,
  /** Transparent window size (includes room for the soft drop shadow around the badge). */
  windowWidthPx: 300,
  windowHeightPx: 144,
} as const;

export const POPUP_IPC_CHANNEL = {
  getSnapshot: "popup:getSnapshot",
  getAudio: "popup:getAudio",
  command: "popup:command",
  snapshot: "popup:snapshot",
  audio: "popup:audio",
  getPreferences: "popup:getPreferences",
  preferences: "popup:preferences",
  skip: "popup:skip",
  mouseEvents: "popup:setMouseEvents",
} as const;
