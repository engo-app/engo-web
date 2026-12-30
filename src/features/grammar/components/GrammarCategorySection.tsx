import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { GrammarTopicItem } from '../types';

interface GrammarCategorySectionProps {
  topic: GrammarTopicItem;
}

export function GrammarCategorySection({ topic }: GrammarCategorySectionProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-background">
      {/* Tiêu đề nhóm chủ điểm + badge CEFR + thanh tiến độ đen trắng */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
              {topic.title}
            </h2>
            <span className="rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {topic.cefrLevel}
            </span>
          </div>
          {topic.description && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {topic.description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="text-xs text-muted-foreground tabular-nums">
            {topic.completedCount} / {topic.totalCount} bài
          </span>
          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-track-pill">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${topic.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Danh sách các bài học trong chủ điểm */}
      <div className="divide-y divide-border border-t border-border">
        {topic.lessons.map((lesson) => {
          const lessonPath = `/grammar/${lesson.slug}`;

          return (
            <div
              key={lesson.id}
              className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-canvas/70 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="min-w-0 flex-1">
                <Link
                  to={lessonPath}
                  className="text-[13px] font-medium tracking-[-0.01em] text-foreground transition-colors hover:text-brand"
                >
                  {lesson.title}
                </Link>
                <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                  Sơ đồ minh họa · Khoảng {lesson.estimatedMinutes} phút
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                {lesson.isCompleted ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <Check className="size-4 text-ok" strokeWidth={2} />
                    <span>Đã học</span>
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Chưa học
                  </span>
                )}

                <Link
                  to={lessonPath}
                  className={cn(
                    buttonVariants({
                      variant: lesson.isCompleted ? 'outline' : 'default',
                    }),
                    'h-8 min-w-[78px] rounded-full px-4 text-[13px] whitespace-nowrap',
                  )}
                >
                  {lesson.isCompleted ? 'Xem lại' : 'Học'}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
