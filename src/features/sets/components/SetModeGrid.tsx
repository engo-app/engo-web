import {
  ArrowUpRight,
  ClipboardCheck,
  Layers,
  LayoutGrid,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

interface SetModeGridProps {
  setId: string;
  cardCount: number;
}

const CARD_BASE_CLASS =
  'group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:bg-brand-soft/25';

export function SetModeGrid({ setId, cardCount }: SetModeGridProps) {
  const hasCards = cardCount > 0;

  const handleEmptyWarning = () => {
    toast.info('Bộ thẻ chưa có thuật ngữ nào để học.');
  };

  const launchModes = [
    {
      key: 'flashcards',
      title: 'Flashcards',
      subtitle: 'Lật thẻ ghi nhớ 3D',
      to: `/sets/${setId}/flashcards`,
      icon: Layers,
      iconClass:
        'bg-brand-soft text-brand group-hover:bg-brand group-hover:text-brand-foreground',
    },
    {
      key: 'learn',
      title: 'Học thích ứng (Learn)',
      subtitle: 'Luyện 4 đáp án & gõ từ',
      to: `/sets/${setId}/learn`,
      icon: Sparkles,
      iconClass:
        'bg-gallery text-foreground group-hover:bg-brand group-hover:text-brand-foreground',
    },
    {
      key: 'test',
      title: 'Kiểm tra (Test)',
      subtitle: 'Tự sinh đề chấm điểm',
      to: `/sets/${setId}/test`,
      icon: ClipboardCheck,
      iconClass:
        'bg-gallery text-foreground group-hover:bg-brand group-hover:text-brand-foreground',
    },
    {
      key: 'match',
      title: 'Ghép thẻ (Match)',
      subtitle: 'Ghép cặp tính giờ đua kỷ lục',
      to: `/sets/${setId}/match`,
      icon: LayoutGrid,
      iconClass:
        'bg-gallery text-foreground group-hover:bg-brand group-hover:text-brand-foreground',
    },
  ] as const;

  return (
    <section aria-label="Chọn chế độ học" className="space-y-3">
      <h2 className="text-xs font-semibold tracking-[-0.01em] text-muted-foreground">
        Chọn chế độ học
      </h2>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {launchModes.map((mode) => {
          const Icon = mode.icon;
          const content = (
            <>
              <div className="flex items-center justify-between">
                <div
                  className={`flex size-9 items-center justify-center rounded-xl transition-colors ${mode.iconClass}`}
                >
                  <Icon className="size-4.5" strokeWidth={1.75} />
                </div>
                <ArrowUpRight
                  className="size-4 text-faint transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
                  strokeWidth={1.8}
                />
              </div>
              <div>
                <p className="font-heading text-base font-semibold tracking-[-0.015em] text-foreground">
                  {mode.title}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {mode.subtitle}
                </p>
              </div>
            </>
          );

          return hasCards ? (
            <Link key={mode.key} to={mode.to} className={CARD_BASE_CLASS}>
              {content}
            </Link>
          ) : (
            <button
              key={mode.key}
              type="button"
              onClick={handleEmptyWarning}
              className={`${CARD_BASE_CLASS} cursor-pointer opacity-70`}
            >
              {content}
            </button>
          );
        })}
      </div>
    </section>
  );
}
