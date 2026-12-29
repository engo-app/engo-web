import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Plus } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ContinueLearningItem {
  id: string;
  title: string;
  subtitle: string;
  progressLabel?: string;
  progressPercent: number;
  actionLabel: string;
  to: string;
}

interface ContinueLearningCardProps {
  items: ContinueLearningItem[];
}

export function ContinueLearningCard({ items }: ContinueLearningCardProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-background">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="text-sm font-semibold text-foreground">Tiếp tục học</h2>
        <Link
          to="/library"
          className="inline-flex items-center gap-1 text-[13px] font-medium tracking-[-0.01em] text-foreground-soft transition-colors hover:text-foreground"
        >
          Xem thư viện
          <ArrowRight className="size-3.5" strokeWidth={1.7} />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-gallery text-muted-foreground">
            <Layers className="size-5" strokeWidth={1.6} />
          </div>
          <h3 className="mt-4 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground">
            Bạn chưa có bộ thẻ nào
          </h3>
          <p className="mt-1.5 max-w-sm text-[13px] leading-[1.6] text-muted-foreground">
            Tạo bộ thẻ từ vựng đầu tiên hoặc khám phá các bộ học liệu chuẩn của
            Engo để bắt đầu hành trình ghi nhớ lâu.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/sets/new"
              className={buttonVariants({ variant: 'default' })}
            >
              <Plus className="size-3.5" strokeWidth={1.8} />
              Tạo bộ thẻ đầu tiên
            </Link>
            <Link
              to="/explore"
              className={buttonVariants({ variant: 'outline' })}
            >
              Khám phá bộ thẻ
            </Link>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <Link
                  to={item.to}
                  className="block truncate text-sm font-medium text-foreground transition-colors hover:text-brand"
                >
                  {item.title}
                </Link>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {item.subtitle}
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                {(() => {
                  const percent = Math.min(
                    100,
                    Math.max(0, item.progressPercent),
                  );
                  const isDone = percent === 100;
                  const barColor = isDone ? 'bg-ok' : 'bg-brand';

                  return (
                    <div className="flex w-32 flex-col gap-1.5">
                      <div className="flex items-center justify-between text-[11px] tabular-nums">
                        <span className="text-muted-foreground">
                          {item.progressLabel ?? 'Tiến độ'}
                        </span>
                        <span
                          className={
                            isDone
                              ? 'font-semibold text-ok'
                              : percent > 0
                                ? 'font-semibold text-foreground'
                                : 'text-muted-foreground'
                          }
                        >
                          {percent}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}

                <Link
                  to={item.to}
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'h-8 px-3.5',
                  )}
                >
                  {item.actionLabel}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
