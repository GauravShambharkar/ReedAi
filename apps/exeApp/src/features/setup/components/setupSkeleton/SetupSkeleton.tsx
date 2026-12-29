export const SetupSkeleton = () => {
  return (
    <div
      aria-busy="true"
      aria-label="Loading ReedAi setup"
      className="flex w-full max-w-[600px] flex-col items-center animate-pulse"
    >
      <div className="h-9 w-12 rounded-lg bg-white/[0.06]" />
      <div className="mt-5 h-8 w-32 rounded-lg bg-white/[0.06]" />
      <div className="mt-3 h-4 w-[360px] max-w-full rounded bg-white/[0.05]" />
      <div className="mt-2 h-4 w-[280px] max-w-full rounded bg-white/[0.05]" />

      <div className="mt-8 w-full divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111113]/80">
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <div
            key={row}
            className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            <div className="flex-1">
              <div className="h-4 w-28 rounded bg-white/[0.07]" />
              <div className="mt-2 h-3 w-56 max-w-full rounded bg-white/[0.04]" />
            </div>
            <div className="h-9 w-[190px] rounded-lg bg-white/[0.05]" />
          </div>
        ))}
      </div>
    </div>
  );
};
