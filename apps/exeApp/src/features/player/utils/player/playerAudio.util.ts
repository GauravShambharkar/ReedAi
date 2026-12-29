export interface PlayerAudioController {
  play: (positionMs: number) => void;
  pause: () => void;
  seek: (positionMs: number) => void;
  setMuted: (muted: boolean) => void;
  stop: () => void;
}

let activeController: PlayerAudioController | null = null;

export const registerPlayerAudioController = (
  controller: PlayerAudioController
): (() => void) => {
  activeController = controller;
  return () => {
    if (activeController === controller) activeController = null;
  };
};

export const getPlayerAudioController = (): PlayerAudioController | null =>
  activeController;
