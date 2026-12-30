import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui/segmented-control';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/types/api';
import { GrammarCategorySection } from './components/GrammarCategorySection';
import { useGetGrammarTopicsQuery } from './grammarApi';
import type { GrammarLevelFilter } from './types';

const LEVEL_FILTER_OPTIONS: ReadonlyArray<SegmentedOption<GrammarLevelFilter>> =
  [
    { value: 'ALL', label: 'Tất cả' },
    { value: 'A1', label: 'A1' },
    { value: 'A2', label: 'A2' },
    { value: 'B1', label: 'B1' },
    { value: 'B2', label: 'B2' },
    { value: 'C1', label: 'C1' },
  ];

function GrammarListSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2].map((section) => (
        <div
          key={section}
          className="overflow-hidden rounded-xl border border-border bg-background"
        >
          <div className="flex items-center justify-between px-6 py-4">
            <div className="h-6 w-52 animate-pulse rounded bg-gallery" />
            <div className="h-2 w-32 animate-pulse rounded-full bg-gallery" />
          </div>
          <div className="divide-y divide-border border-t border-border">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="flex items-center justify-between px-6 py-4"
              >
                <div className="space-y-2">
                  <div className="h-4 w-64 animate-pulse rounded bg-gallery" />
                  <div className="h-3 w-40 animate-pulse rounded bg-gallery" />
                </div>
                <div className="h-8 w-20 animate-pulse rounded-full bg-gallery" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function GrammarListPage() {
  const [selectedLevel, setSelectedLevel] = useState<GrammarLevelFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce 300ms tránh spam API khi người dùng đang gõ
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const queryParams = useMemo(
    () => ({
      ...(selectedLevel !== 'ALL' && { cefrLevel: selectedLevel }),
      ...(debouncedSearch && { search: debouncedSearch }),
    }),
    [selectedLevel, debouncedSearch],
  );

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetGrammarTopicsQuery(queryParams);

  const topics = useMemo(() => data?.topics ?? [], [data?.topics]);
  const summary = data?.summary;

  const nextLessonSlug = useMemo(() => {
    for (const topic of topics) {
      const pending = topic.lessons.find((lesson) => !lesson.isCompleted);
      if (pending) return pending.slug;
    }
    return topics[0]?.lessons[0]?.slug ?? null;
  }, [topics]);

  const hasActiveFilter = selectedLevel !== 'ALL' || searchQuery.trim() !== '';

  const handleResetFilters = () => {
    setSelectedLevel('ALL');
    setSearchQuery('');
    setDebouncedSearch('');
  };

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-10">
      {/* Tiêu đề trang + tiến độ tổng thể thật + nút cam CTA */}
      <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[32px] sm:leading-[38px]">
            Ngữ pháp tiếng Anh
          </h1>
          {isLoading ? (
            <div className="mt-2 h-5 w-72 animate-pulse rounded bg-gallery" />
          ) : (
            <p className="mt-1.5 text-sm text-muted-foreground tabular-nums">
              {summary?.completedLessons ?? 0} / {summary?.totalLessons ?? 0}{' '}
              bài đã hoàn thành ({summary?.progressPercent ?? 0}%) · Đều có sơ
              đồ minh họa và bài tập
            </p>
          )}
        </div>

        {nextLessonSlug && (
          <Link
            to={`/grammar/${nextLessonSlug}`}
            className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-full bg-brand px-5 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap text-white transition-colors hover:bg-brand-hover"
          >
            <span>Tiếp tục học ngữ pháp</span>
            <ArrowRight className="size-4 shrink-0" strokeWidth={1.8} />
          </Link>
        )}
      </div>

      {/* Thanh lọc trình độ A1-C1 + ô tìm kiếm */}
      <div className="flex flex-col gap-3 pb-6 md:flex-row md:items-center md:justify-between">
        <SegmentedControl
          options={LEVEL_FILTER_OPTIONS}
          value={selectedLevel}
          onChange={setSelectedLevel}
          ariaLabel="Lọc theo trình độ CEFR"
          size="md"
        />

        <div className="relative w-full md:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.8}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Tìm chủ điểm ngữ pháp..."
            aria-label="Tìm chủ điểm ngữ pháp"
            className="h-10 w-full rounded-lg border border-border bg-background pr-9 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-canvas hover:text-foreground"
            >
              <X className="size-3.5" strokeWidth={1.8} />
            </button>
          )}
        </div>
      </div>

      {/* Nội dung: Loading / Error / Danh sách chủ điểm / Rỗng */}
      {isLoading ? (
        <GrammarListSkeleton />
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-background px-6 py-16 text-center">
          <div className="flex size-11 items-center justify-center rounded-full border border-destructive/30 bg-destructive/5 text-destructive">
            <AlertCircle className="size-5" strokeWidth={1.75} />
          </div>
          <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
            Không thể tải danh mục ngữ pháp
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {getApiErrorMessage(
              error,
              'Đã có lỗi khi kết nối tới máy chủ. Vui lòng thử lại.',
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              void refetch();
            }}
            className="mt-5 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-4 text-[13px] font-medium text-foreground transition-colors hover:bg-canvas"
          >
            <RotateCcw className="size-3.5" strokeWidth={1.8} />
            <span>Thử lại</span>
          </button>
        </div>
      ) : topics.length > 0 ? (
        <div
          className={cn(
            'space-y-6 transition-opacity',
            isFetching && 'opacity-70',
          )}
        >
          {topics.map((topic) => (
            <GrammarCategorySection key={topic.id} topic={topic} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-background px-6 py-16 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-gallery text-muted-foreground">
            <BookOpen className="size-5" strokeWidth={1.75} />
          </div>
          <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
            Không tìm thấy chủ điểm phù hợp
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Thử đổi trình độ CEFR hoặc nhập từ khóa khác để khám phá các bài học
            ngữ pháp trên Engo.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex h-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background px-4 text-[13px] font-medium text-foreground transition-colors hover:bg-canvas"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      )}
    </div>
  );
}
