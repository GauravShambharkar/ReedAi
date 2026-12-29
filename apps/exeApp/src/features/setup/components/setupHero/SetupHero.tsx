import { ReedAiLogo } from "../reedAiLogo/ReedAiLogo";

export const SetupHero = () => {
  return (
    <header className="flex flex-col items-center text-center">
      <ReedAiLogo className="h-9 w-12" />
      <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-white">
        ReedAi
      </h1>
      <p className="mt-3 max-w-[440px] text-sm leading-relaxed text-zinc-400">
        Select text anywhere, press your shortcut, and hear it read aloud
        privately on this device with Kokoro-82M.
      </p>
    </header>
  );
};
