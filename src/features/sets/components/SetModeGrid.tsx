import { ClipboardCheck, Layers, LayoutGrid, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

interface SetModeGridProps {
  setId: string;
  cardCount: number;
}

export function SetModeGrid({ setId, cardCount }: SetModeGridProps) {
  const hasCards = cardCount > 0;

  const handleComingSoon = (label: string) => {
    toast.info(`Chế độ ${label} sắp ra mắt trên Engo!`);
  };

  const handleEmptyWarning = () => {
    toast.info('Bộ thẻ chưa có thuật ngữ nào để học.');
  };

  return (
    <section
      aria-label="Chọn chế độ học"
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
    >
      {/* 1. Flashcards (Primary cam) */}
      {hasCards ? (
        <Link
          to={`/sets/${setId}/flashcards`}
          className="group flex flex-col justify-between gap-4 rounded-2xl bg-brand p-5 text-brand-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-0.5 hover:bg-brand-hover"
        >
          <div className="flex size-9 items-center justify-center rounded-xl bg-white/15">
            <Layers className="size-4.5" strokeWidth={1.8} />
          </div>
          <div>
            <p className="font-heading text-base font-semibold tracking-[-0.015em]">
              Flashcards
            </p>
            <p className="mt-0.5 text-xs text-white/80">Lật thẻ ghi nhớ</p>
          </div>
        </Link>
      ) : (
        <button
          type="button"
          onClick={handleEmptyWarning}
          className="flex cursor-pointer flex-col justify-between gap-4 rounded-2xl bg-brand/60 p-5 text-left text-brand-foreground"
        >
          <div className="flex size-9 items-center justify-center rounded-xl bg-white/15">
            <Layers className="size-4.5" strokeWidth={1.8} />
          </div>
          <div>
            <p className="font-heading text-base font-semibold tracking-[-0.015em]">
              Flashcards
            </p>
            <p className="mt-0.5 text-xs text-white/80">Lật thẻ ghi nhớ</p>
          </div>
        </button>
      )}

      {/* 2. Học thích ứng (Learn) */}
      {hasCards ? (
        <Link
          to={`/sets/${setId}/learn`}
          className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all hover:-translate-y-0.5 hover:border-border-strong hover:bg-canvas/50"
        >
          <div className="flex size-9 items-center justify-center rounded-xl bg-gallery text-foreground">
            <Sparkles className="size-4.5" strokeWidth={1.7} />
          </div>
          <div>
            <p className="font-heading text-base font-semibold tracking-[-0.015em] text-foreground">
              Học thích ứng (Learn)
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Luyện đến khi thuộc
            </p>
          </div>
        </Link>
      ) : (
        <button
          type="button"
          onClick={handleEmptyWarning}
          className="flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-5 text-left opacity-70"
        >
          <div className="flex size-9 items-center justify-center rounded-xl bg-gallery text-foreground">
            <Sparkles className="size-4.5" strokeWidth={1.7} />
          </div>
          <div>
            <p className="font-heading text-base font-semibold tracking-[-0.015em] text-foreground">
              Học thích ứng (Learn)
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Luyện đến khi thuộc
            </p>
          </div>
        </button>
      )}

      {/* 3. Kiểm tra (Test) */}
      <button
        type="button"
        onClick={() => handleComingSoon('Kiểm tra (Test)')}
        className="group flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all hover:-translate-y-0.5 hover:border-border-strong hover:bg-canvas/50"
      >
        <div className="flex size-9 items-center justify-center rounded-xl bg-gallery text-foreground">
          <ClipboardCheck className="size-4.5" strokeWidth={1.7} />
        </div>
        <div>
          <p className="font-heading text-base font-semibold tracking-[-0.015em] text-foreground">
            Kiểm tra (Test)
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Tự sinh đề chấm điểm
          </p>
        </div>
      </button>

      {/* 4. Ghép thẻ (Match) */}
      {hasCards ? (
        <Link
          to={`/sets/${setId}/match`}
          className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all hover:-translate-y-0.5 hover:border-border-strong hover:bg-canvas/50"
        >
          <div className="flex size-9 items-center justify-center rounded-xl bg-gallery text-foreground">
            <LayoutGrid className="size-4.5" strokeWidth={1.7} />
          </div>
          <div>
            <p className="font-heading text-base font-semibold tracking-[-0.015em] text-foreground">
              Ghép thẻ (Match)
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Ghép cặp tính giờ
            </p>
          </div>
        </Link>
      ) : (
        <button
          type="button"
          onClick={handleEmptyWarning}
          className="flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-5 text-left opacity-70"
        >
          <div className="flex size-9 items-center justify-center rounded-xl bg-gallery text-foreground">
            <LayoutGrid className="size-4.5" strokeWidth={1.7} />
          </div>
          <div>
            <p className="font-heading text-base font-semibold tracking-[-0.015em] text-foreground">
              Ghép thẻ (Match)
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Ghép cặp tính giờ
            </p>
          </div>
        </button>
      )}
    </section>
  );
}
