export function SetDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1120px] space-y-6 px-4 py-8 sm:px-6">
      <div className="space-y-2.5">
        <div className="h-4 w-44 animate-pulse rounded bg-gallery" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="h-8 w-72 animate-pulse rounded bg-gallery" />
          <div className="flex gap-2">
            <div className="h-9 w-24 animate-pulse rounded-full bg-gallery" />
            <div className="h-9 w-24 animate-pulse rounded-full bg-gallery" />
          </div>
        </div>
        <div className="h-4 w-80 animate-pulse rounded bg-gallery" />
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-[118px] animate-pulse rounded-2xl border border-border bg-background"
          />
        ))}
      </div>

      <div className="h-[280px] animate-pulse rounded-2xl border border-border bg-background" />

      <div className="space-y-3">
        <div className="h-6 w-48 animate-pulse rounded bg-gallery" />
        <div className="h-[260px] animate-pulse rounded-2xl border border-border bg-background" />
      </div>
    </div>
  );
}
