import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { GrammarCategoryGroup, GrammarTopicSummary } from '../types';

interface GrammarCategorySectionProps {
  group: GrammarCategoryGroup;
}

function getActionMeta(topic: GrammarTopicSummary): {
  label: string;
  variant: 'default' | 'outline';
} {
  if (topic.status === 'IN_PROGRESS') {
    return { label: 'Tiếp tục', variant: 'default' };
  }
  if (topic.status === 'COMPLETED') {
    return { label: 'Xem lại', variant: 'outline' };
  }
  return { label: 'Học', variant: 'outline' };
}

export function GrammarCategorySection({ group }: GrammarCategorySectionProps) {
  const totalCount = group.topics.length;
  const completedCount = group.topics.filter(
    (topic) => topic.status === 'COMPLETED',
  ).length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-background">
      {/* Tiêu đề nhóm + thanh tiến độ đen trắng */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
          {group.categoryTitle}
        </h2>

        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground tabular-nums">
            {completedCount} / {totalCount} bài
          </span>
          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-track-pill">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Danh sách từng chủ điểm */}
      <div className="divide-y divide-border border-t border-border">
        {group.topics.map((topic) => {
          const action = getActionMeta(topic);
          const topicPath = `/grammar/${topic.slug}`;

          return (
            <div
              key={topic.id}
              className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-canvas/70 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={topicPath}
                    className="text-[13px] font-medium tracking-[-0.01em] text-foreground transition-colors hover:text-brand"
                  >
                    {topic.title}
                  </Link>
                  <span className="rounded-full border border-border bg-canvas px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {topic.cefrLevel}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                  {topic.visualTypeLabel} · {topic.exerciseCount} câu
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                {topic.status === 'COMPLETED' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <Check className="size-4 text-ok" strokeWidth={2} />
                    <span>Đã học</span>
                  </span>
                )}

                {topic.status === 'IN_PROGRESS' && (
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">
                    {topic.progressPercent}%
                  </span>
                )}

                {topic.status === 'NOT_STARTED' && (
                  <span className="text-xs text-muted-foreground">
                    Chưa học
                  </span>
                )}

                <Link
                  to={topicPath}
                  className={cn(
                    buttonVariants({ variant: action.variant }),
                    'h-8 min-w-[78px] rounded-full px-4 text-[13px] whitespace-nowrap',
                  )}
                >
                  {action.label}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
