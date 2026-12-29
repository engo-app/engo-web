export function MatchSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="h-14 border-b border-border bg-background px-4 sm:px-8">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4">
          <div className="h-6 w-40 animate-pulse rounded bg-gallery" />
          <div className="h-6 w-24 animate-pulse rounded bg-gallery" />
          <div className="h-8 w-32 animate-pulse rounded-full bg-gallery" />
        </div>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="grid w-full max-w-[920px] grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4">
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[116px] animate-pulse rounded-2xl border border-border bg-background"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export function MatchPage() {
  // ENGO-41: dựng trọn bộ UI Frame 11 (không tạo file mock); ENGO-73 sẽ nối useGetSetByIdQuery & useCreateStudySessionMutation
  return <MatchSkeleton />;
}
