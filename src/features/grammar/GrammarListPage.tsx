import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui/segmented-control';
import { GrammarCategorySection } from './components/GrammarCategorySection';
import { MOCK_GRAMMAR_TOPICS } from './data/mockGrammarTopics';
import type { GrammarCategoryGroup, GrammarLevelFilter } from './types';

const LEVEL_FILTER_OPTIONS: ReadonlyArray<SegmentedOption<GrammarLevelFilter>> =
  [
    { value: 'ALL', label: 'Tất cả' },
    { value: 'A1', label: 'A1' },
    { value: 'A2', label: 'A2' },
    { value: 'B1', label: 'B1' },
    { value: 'B2', label: 'B2' },
    { value: 'C1', label: 'C1' },
  ];

export function GrammarListPage() {
  const [selectedLevel, setSelectedLevel] = useState<GrammarLevelFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const allTopics = MOCK_GRAMMAR_TOPICS;

  const totalTopics = allTopics.length;
  const completedTopics = useMemo(
    () => allTopics.filter((topic) => topic.status === 'COMPLETED').length,
    [allTopics],
  );
  const overallPercent =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const filteredGroups = useMemo<GrammarCategoryGroup[]>(() => {
    const keyword = searchQuery.trim().toLowerCase();

    const filtered = allTopics.filter((topic) => {
      if (selectedLevel !== 'ALL' && topic.cefrLevel !== selectedLevel) {
        return false;
      }
      if (!keyword) return true;
      return (
        topic.title.toLowerCase().includes(keyword) ||
        topic.categoryTitle.toLowerCase().includes(keyword) ||
        topic.visualTypeLabel.toLowerCase().includes(keyword)
      );
    });

    const groupMap = new Map<string, GrammarCategoryGroup>();
    for (const topic of filtered) {
      const existing = groupMap.get(topic.categoryKey);
      if (existing) {
        existing.topics.push(topic);
      } else {
        groupMap.set(topic.categoryKey, {
          categoryKey: topic.categoryKey,
          categoryTitle: topic.categoryTitle,
          topics: [topic],
        });
      }
    }

    return Array.from(groupMap.values());
  }, [allTopics, selectedLevel, searchQuery]);

  const hasActiveFilter = selectedLevel !== 'ALL' || searchQuery.trim() !== '';

  const handleResetFilters = () => {
    setSelectedLevel('ALL');
    setSearchQuery('');
  };

  const handleComprehensiveTest = () => {
    toast.info('Bài kiểm tra tổng hợp ngữ pháp sẽ được mở ở bản tích hợp API.');
  };

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-10">
      {/* Tiêu đề trang + tiến độ tổng thể + nút cam CTA */}
      <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[32px] sm:leading-[38px]">
            Ngữ pháp tiếng Anh
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground tabular-nums">
            {completedTopics} / {totalTopics} bài đã hoàn thành (
            {overallPercent}
            %) · Đều có sơ đồ minh họa và bài tập
          </p>
        </div>

        <button
          type="button"
          onClick={handleComprehensiveTest}
          className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-full bg-brand px-5 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap text-white transition-colors hover:bg-brand-hover"
        >
          <span>Kiểm tra tổng hợp</span>
          <ArrowRight className="size-4 shrink-0" strokeWidth={1.8} />
        </button>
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

      {/* Danh sách các nhóm chủ điểm hoặc trạng thái rỗng */}
      {filteredGroups.length > 0 ? (
        <div className="space-y-6">
          {filteredGroups.map((group) => (
            <GrammarCategorySection key={group.categoryKey} group={group} />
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
