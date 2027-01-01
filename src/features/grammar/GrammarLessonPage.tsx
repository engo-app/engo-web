import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Loader2,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/types/api';
import { GrammarTimeline } from './components/GrammarTimeline';
import {
  useGetGrammarLessonQuery,
  useMarkLessonCompletedMutation,
  useUnmarkLessonCompletedMutation,
} from './grammarApi';
import {
  buildTimelineFromVisualSchema,
  parseMarkdownSections,
} from './utils/lessonMapper';

function getNotesStorageKey(slug: string): string {
  return `engo:grammar-notes:${slug}`;
}

function loadLessonNotes(slug: string): string[] {
  try {
    const raw = window.localStorage.getItem(getNotesStorageKey(slug));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

function saveLessonNotes(slug: string, notes: string[]): void {
  try {
    window.localStorage.setItem(
      getNotesStorageKey(slug),
      JSON.stringify(notes),
    );
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
}

/** Render inline `code` và *italic* (dùng được bên trong **bold**) */
function renderCodeAndItalic(text: string, keyPrefix = ''): ReactNode[] {
  const innerRegex = /(`[^`]+`|\*[^*]+\*)/g;
  const parts = text.split(innerRegex);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}${idx}`;
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={key}
          className="rounded border border-border bg-canvas px-1.5 py-0.5 font-mono text-[12px] font-medium text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return (
        <em key={key} className="italic text-foreground-soft">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

/** Render các định dạng inline cơ bản: **bold** (hỗ trợ lồng `code`), `code`, *italic* */
function renderInlineMarkdown(text: string): ReactNode[] {
  const boldRegex = /(\*\*[^*]+\*\*)/g;
  const parts = text.split(boldRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={`b-${idx}`} className="font-semibold text-foreground">
          {renderCodeAndItalic(part.slice(2, -2), `b-${idx}-`)}
        </strong>
      );
    }
    return (
      <span key={`t-${idx}`}>{renderCodeAndItalic(part, `t-${idx}-`)}</span>
    );
  });
}

function GrammarLessonSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-10">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6 rounded-xl border border-border bg-background p-6 sm:p-8">
          <div className="h-4 w-40 animate-pulse rounded bg-gallery" />
          <div className="flex items-center justify-between gap-4 border-b border-border pb-6">
            <div className="h-9 w-72 animate-pulse rounded bg-gallery" />
            <div className="h-9 w-36 animate-pulse rounded-full bg-gallery" />
          </div>
          <div className="h-44 animate-pulse rounded-xl bg-gallery" />
          <div className="h-32 animate-pulse rounded-xl bg-gallery" />
          <div className="h-28 animate-pulse rounded-xl bg-gallery" />
        </div>
        <div className="space-y-6">
          <div className="h-64 animate-pulse rounded-xl border border-border bg-background" />
          <div className="h-52 animate-pulse rounded-xl border border-border bg-background" />
        </div>
      </div>
    </div>
  );
}

export function GrammarLessonPage() {
  const { slug } = useParams<{ slug: string }>();

  const {
    data: lesson,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetGrammarLessonQuery(slug ?? '', { skip: !slug });

  const [markCompleted, { isLoading: isMarking }] =
    useMarkLessonCompletedMutation();
  const [unmarkCompleted, { isLoading: isUnmarking }] =
    useUnmarkLessonCompletedMutation();

  const isTogglingComplete = isMarking || isUnmarking;

  const [notes, setNotes] = useState<string[]>([]);
  const [noteDraft, setNoteDraft] = useState('');

  useEffect(() => {
    if (!lesson?.slug) return;
    setNotes(loadLessonNotes(lesson.slug));
    setNoteDraft('');
  }, [lesson?.slug]);

  const visual = lesson?.visualSchemaJson ?? null;
  const timelineConfig = useMemo(
    () => buildTimelineFromVisualSchema(visual),
    [visual],
  );
  const contentSections = useMemo(
    () => parseMarkdownSections(lesson?.contentMd ?? ''),
    [lesson?.contentMd],
  );

  const formulas = visual?.formulas ?? [];
  const examples = visual?.examples ?? [];
  const signals = visual?.signals ?? [];
  const mistakes = visual?.commonMistakes ?? [];
  const shortFormula = formulas[0]?.pattern ?? null;

  const diagramType = visual?.diagramType;
  const hasStructureDiagram =
    (diagramType === 'formula-split' || diagramType === 'transform') &&
    formulas.length > 0;

  const tableOfContents = useMemo(() => {
    const items: Array<{ id: string; label: string }> = [];
    if (timelineConfig) {
      items.push({ id: 'timeline', label: 'Sơ đồ dòng thời gian' });
    } else if (hasStructureDiagram) {
      items.push({ id: 'structure-diagram', label: 'Sơ đồ cấu trúc' });
    }
    if (contentSections.length > 0) {
      items.push({ id: 'theory', label: 'Kiến thức trọng tâm' });
    }
    if (formulas.length > 0) {
      items.push({ id: 'formulas', label: 'Công thức' });
    }
    if (examples.length > 0) {
      items.push({ id: 'examples', label: 'Ví dụ minh họa' });
    }
    if (signals.length > 0) {
      items.push({ id: 'signals', label: 'Dấu hiệu nhận biết' });
    }
    if (mistakes.length > 0) {
      items.push({ id: 'mistakes', label: 'Lỗi thường gặp' });
    }
    items.push({ id: 'quiz', label: 'Bài tập & Hoàn thành' });
    return items;
  }, [
    timelineConfig,
    hasStructureDiagram,
    contentSections.length,
    formulas.length,
    examples.length,
    signals.length,
    mistakes.length,
  ]);

  const handleToggleComplete = async () => {
    if (!lesson || isTogglingComplete) return;
    try {
      if (lesson.isCompleted) {
        await unmarkCompleted({
          lessonId: lesson.id,
          slug: lesson.slug,
        }).unwrap();
        toast.success('Đã bỏ đánh dấu hoàn thành bài học');
      } else {
        await markCompleted({
          lessonId: lesson.id,
          slug: lesson.slug,
        }).unwrap();
        toast.success('Chúc mừng! Bạn đã hoàn thành bài học ngữ pháp này.');
      }
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, 'Không thể cập nhật trạng thái bài học.'),
      );
    }
  };

  const handleAddNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lesson) return;
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    const nextNotes = [...notes, trimmed];
    setNotes(nextNotes);
    saveLessonNotes(lesson.slug, nextNotes);
    setNoteDraft('');
    toast.success('Đã lưu ghi chú cho bài học');
  };

  const handleRemoveNote = (indexToRemove: number) => {
    if (!lesson) return;
    const nextNotes = notes.filter((_, idx) => idx !== indexToRemove);
    setNotes(nextNotes);
    saveLessonNotes(lesson.slug, nextNotes);
  };

  if (isLoading) {
    return <GrammarLessonSkeleton />;
  }

  if (isError || !lesson) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="w-full rounded-2xl border border-border bg-background p-8">
          <div className="mx-auto flex size-11 items-center justify-center rounded-full border border-destructive/30 bg-destructive/5 text-destructive">
            <AlertCircle className="size-5" strokeWidth={1.75} />
          </div>
          <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
            Không tìm thấy bài học ngữ pháp
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {getApiErrorMessage(
              error,
              'Bài học này có thể chưa được xuất bản hoặc đường dẫn không tồn tại.',
            )}
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              to="/grammar"
              className={cn(
                buttonVariants({ variant: 'default' }),
                'h-10 w-full rounded-full px-5',
              )}
            >
              Quay lại Danh mục Ngữ pháp
            </Link>
            <button
              type="button"
              onClick={() => {
                void refetch();
              }}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-canvas"
            >
              <RotateCcw className="size-4" strokeWidth={1.8} />
              <span>Thử lại</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-10">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Cột trái: Nội dung bài học chính */}
        <article className="rounded-xl border border-border bg-background p-6 sm:p-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Điều hướng"
            className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
          >
            <Link
              to="/grammar"
              className="transition-colors hover:text-foreground"
            >
              Ngữ pháp
            </Link>
            <span aria-hidden="true">/</span>
            <span>{lesson.topic.title}</span>
            <span aria-hidden="true">·</span>
            <span className="rounded-full border border-border bg-canvas px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {lesson.topic.cefrLevel}
            </span>
          </nav>

          {/* Tiêu đề bài học + công thức ngắn + nút Đánh dấu đã học */}
          <header className="mt-3 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[32px] sm:leading-[38px]">
                  {lesson.title}
                </h1>
                {shortFormula && (
                  <span className="rounded-full border border-border bg-canvas px-3.5 py-1 text-[13px] font-medium text-foreground-soft">
                    {shortFormula}
                  </span>
                )}
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                <Clock className="size-3.5" strokeWidth={1.75} />
                <span>
                  Thời lượng đọc khoảng {lesson.estimatedMinutes} phút
                </span>
              </p>
            </div>

            <button
              type="button"
              disabled={isTogglingComplete}
              onClick={() => {
                void handleToggleComplete();
              }}
              className={cn(
                'inline-flex h-9 w-fit shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[13px] font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                lesson.isCompleted
                  ? 'border-ok/30 bg-ok/5 text-ok'
                  : 'border-border bg-background text-foreground hover:border-border-strong hover:bg-canvas',
              )}
            >
              {isTogglingComplete ? (
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />
              ) : (
                lesson.isCompleted && (
                  <Check className="size-4" strokeWidth={2} />
                )
              )}
              <span>{lesson.isCompleted ? 'Đã học' : 'Đánh dấu đã học'}</span>
            </button>
          </header>

          {/* 1. Sơ đồ dòng thời gian SVG hoặc Sơ đồ cấu trúc trực quan */}
          {timelineConfig && (
            <section
              id="timeline"
              className="scroll-mt-20 border-b border-border py-7"
            >
              <h2 className="mb-4 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
                Sơ đồ dòng thời gian
              </h2>
              <GrammarTimeline
                timeline={timelineConfig}
                lessonTitle={lesson.title}
              />
            </section>
          )}

          {!timelineConfig && hasStructureDiagram && (
            <section
              id="structure-diagram"
              className="scroll-mt-20 border-b border-border py-7"
            >
              <h2 className="mb-4 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
                {diagramType === 'transform'
                  ? 'Sơ đồ chuyển đổi Chủ động → Bị động'
                  : 'Sơ đồ cấu trúc trực quan'}
              </h2>

              {diagramType === 'transform' ? (
                <div className="rounded-xl border border-border bg-canvas/60 p-5">
                  <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
                    <div className="rounded-xl border border-border bg-background p-4">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        Câu chủ động (Active)
                      </p>
                      <p className="mt-1 font-mono text-sm font-semibold text-foreground">
                        S + V + <span className="text-brand">O</span>
                      </p>
                    </div>
                    <div className="flex justify-center">
                      <span className="inline-flex size-8 items-center justify-center rounded-full border border-brand/30 bg-brand-soft text-brand">
                        <ArrowRight className="size-4" strokeWidth={2} />
                      </span>
                    </div>
                    <div className="rounded-xl border border-brand/30 bg-brand-soft/40 p-4">
                      <p className="text-[11px] font-medium text-brand">
                        Câu bị động (Passive)
                      </p>
                      <p className="mt-1 font-mono text-sm font-semibold text-foreground">
                        <span className="text-brand">S (O cũ)</span> + be +
                        V3/ed (+ by O)
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-canvas/60 p-5 sm:grid-cols-2">
                  {formulas.map((formula, idx) => (
                    <div
                      key={`${formula.kind}-${idx}`}
                      className={cn(
                        'rounded-xl border p-4',
                        idx === 0
                          ? 'border-brand/30 bg-brand-soft/35'
                          : 'border-border bg-background',
                      )}
                    >
                      <p
                        className={cn(
                          'text-[11px] font-medium',
                          idx === 0 ? 'text-brand' : 'text-muted-foreground',
                        )}
                      >
                        {formula.kind}
                      </p>
                      <p className="mt-1.5 font-mono text-[13px] font-semibold text-foreground">
                        {formula.pattern}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 2. Kiến thức trọng tâm (từ contentMd của BE) */}
          {contentSections.length > 0 && (
            <section
              id="theory"
              className="scroll-mt-20 space-y-6 border-b border-border py-7"
            >
              {contentSections.map((section, sectionIdx) => (
                <div key={`${section.heading ?? 'section'}-${sectionIdx}`}>
                  {section.heading && (
                    <h2 className="mb-3 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
                      {renderInlineMarkdown(section.heading)}
                    </h2>
                  )}
                  {section.ordered ? (
                    <ol className="space-y-2.5 text-sm leading-relaxed text-foreground-soft">
                      {section.items.map((item, itemIdx) => (
                        <li key={itemIdx} className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand-soft text-[11px] font-semibold text-brand tabular-nums">
                            {itemIdx + 1}
                          </span>
                          <span>{renderInlineMarkdown(item)}</span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <ul className="space-y-2.5 text-sm leading-relaxed text-foreground-soft">
                      {section.items.map((item, itemIdx) => (
                        <li key={itemIdx} className="flex items-start gap-2.5">
                          <span
                            className="mt-2 size-1.5 shrink-0 rounded-full bg-brand"
                            aria-hidden="true"
                          />
                          <span>{renderInlineMarkdown(item)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* 3. Công thức */}
          {formulas.length > 0 && (
            <section
              id="formulas"
              className="scroll-mt-20 border-b border-border py-7"
            >
              <h2 className="mb-4 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
                Công thức
              </h2>
              <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                {formulas.map((formula) => (
                  <div
                    key={`${formula.kind}-${formula.pattern}`}
                    className="flex flex-col gap-1 bg-background px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <span className="text-xs font-medium text-muted-foreground">
                      {formula.kind}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {formula.pattern}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. Ví dụ minh họa */}
          {examples.length > 0 && (
            <section
              id="examples"
              className="scroll-mt-20 border-b border-border py-7"
            >
              <h2 className="mb-5 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
                Ví dụ minh họa
              </h2>
              <ol className="space-y-4">
                {examples.map((example, index) => (
                  <li key={example.en} className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-canvas text-xs font-medium text-foreground-soft tabular-nums">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {example.en}
                      </p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {example.vi}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* 5. Dấu hiệu nhận biết */}
          {signals.length > 0 && (
            <section
              id="signals"
              className="scroll-mt-20 border-b border-border py-7"
            >
              <h2 className="mb-4 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
                Dấu hiệu nhận biết
              </h2>
              <div className="flex flex-wrap gap-2">
                {signals.map((signal) => (
                  <span
                    key={signal}
                    className="rounded-full border border-border bg-background px-3.5 py-1.5 text-sm text-foreground"
                  >
                    {signal}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* 6. Lỗi thường gặp */}
          {mistakes.length > 0 && (
            <section
              id="mistakes"
              className="scroll-mt-20 border-b border-border py-7"
            >
              <h2 className="mb-4 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
                Lỗi thường gặp
              </h2>
              <div className="space-y-4">
                {mistakes.map((mistake) => (
                  <div key={mistake.wrong} className="space-y-2">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="flex items-center gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-foreground">
                        <X
                          className="size-4 shrink-0 text-destructive"
                          strokeWidth={2}
                        />
                        <span>{mistake.wrong}</span>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-lg border border-ok/30 bg-ok/5 px-4 py-3 text-sm text-foreground">
                        <Check
                          className="size-4 shrink-0 text-ok"
                          strokeWidth={2}
                        />
                        <span>{mistake.right}</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {mistake.note}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 7. Bài tập gắn kèm & Hoàn thành bài học */}
          <section
            id="quiz"
            className="scroll-mt-20 border-b border-border py-7"
          >
            <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
              Bài tập & Hoàn thành
            </h2>

            {lesson.quizzes.length > 0 ? (
              <div className="mt-4 space-y-3">
                {lesson.quizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="flex flex-col gap-3 rounded-xl border border-border bg-canvas/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <BookOpen
                          className="size-4 shrink-0 text-muted-foreground"
                          strokeWidth={1.75}
                        />
                        <h3 className="text-sm font-semibold text-foreground">
                          {quiz.title}
                        </h3>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                        {quiz.description ? `${quiz.description} · ` : ''}
                        {quiz.questionCount} câu hỏi
                        {quiz.timeLimitSec
                          ? ` · ${Math.ceil(quiz.timeLimitSec / 60)} phút`
                          : ''}
                      </p>
                    </div>

                    <Link
                      to={`/quizzes/${quiz.id}`}
                      state={{
                        backTo: `/grammar/${lesson.slug}`,
                        backLabel: 'Về bài học',
                      }}
                      className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-full bg-brand px-5 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-brand-hover"
                    >
                      <span>Làm bài tập ngay</span>
                      <ArrowRight
                        className="size-4 shrink-0"
                        strokeWidth={1.8}
                      />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-3 rounded-xl border border-border bg-canvas/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <p className="text-sm text-muted-foreground">
                  {lesson.isCompleted
                    ? 'Bạn đã hoàn thành bài học này và ghi nhận tiến độ học tập.'
                    : 'Đánh dấu hoàn thành bài học sau khi nắm chắc lý thuyết để ghi nhận chuỗi học tập hôm nay.'}
                </p>
                {!lesson.isCompleted && (
                  <button
                    type="button"
                    disabled={isTogglingComplete}
                    onClick={() => {
                      void handleToggleComplete();
                    }}
                    className="inline-flex h-10 w-fit shrink-0 cursor-pointer items-center gap-2 rounded-full bg-brand px-5 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isTogglingComplete ? (
                      <Loader2
                        className="size-4 animate-spin"
                        strokeWidth={2}
                      />
                    ) : (
                      <Check className="size-4 shrink-0" strokeWidth={2} />
                    )}
                    <span>Hoàn thành bài học</span>
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Điều hướng Bài trước / Bài tiếp theo */}
          {(lesson.prevLesson || lesson.nextLesson) && (
            <nav
              aria-label="Điều hướng bài học"
              className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between"
            >
              {lesson.prevLesson ? (
                <Link
                  to={`/grammar/${lesson.prevLesson.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-3 text-left transition-colors hover:border-border-strong hover:bg-canvas"
                >
                  <ArrowLeft
                    className="size-4 shrink-0 text-muted-foreground"
                    strokeWidth={1.8}
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground">
                      Bài trước
                    </p>
                    <p className="truncate text-sm font-medium text-foreground">
                      {lesson.prevLesson.title}
                    </p>
                  </div>
                </Link>
              ) : (
                <div />
              )}

              {lesson.nextLesson && (
                <Link
                  to={`/grammar/${lesson.nextLesson.slug}`}
                  className="inline-flex items-center justify-end gap-2 rounded-xl border border-border bg-background px-4 py-3 text-right transition-colors hover:border-border-strong hover:bg-canvas"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground">
                      Bài tiếp theo
                    </p>
                    <p className="truncate text-sm font-medium text-foreground">
                      {lesson.nextLesson.title}
                    </p>
                  </div>
                  <ArrowRight
                    className="size-4 shrink-0 text-muted-foreground"
                    strokeWidth={1.8}
                  />
                </Link>
              )}
            </nav>
          )}
        </article>

        {/* Cột phải: Ghi chú của bạn + Mục lục bài học (cuộn độc lập) */}
        <aside className="space-y-6 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
          {/* Card Ghi chú của bạn */}
          <section className="rounded-xl border border-border bg-background p-6">
            <h2 className="font-heading text-base font-semibold tracking-[-0.02em] text-foreground">
              Ghi chú của bạn
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Gắn với bài học này
            </p>

            {notes.length > 0 && (
              <ol className="mt-4 divide-y divide-border border-t border-border">
                {notes.map((note, index) => (
                  <li
                    key={`${note}-${index}`}
                    className="flex items-start justify-between gap-2 py-3 text-[13px] leading-relaxed text-foreground-soft"
                  >
                    <span>
                      <span className="mr-1 font-medium text-foreground tabular-nums">
                        {index + 1}.
                      </span>
                      {note}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveNote(index)}
                      aria-label="Xóa ghi chú"
                      className="mt-0.5 shrink-0 cursor-pointer rounded p-1 text-muted-foreground transition-colors hover:bg-canvas hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" strokeWidth={1.75} />
                    </button>
                  </li>
                ))}
              </ol>
            )}

            <form onSubmit={handleAddNote} className="mt-4 space-y-3">
              <textarea
                value={noteDraft}
                onChange={(event) => setNoteDraft(event.target.value)}
                rows={3}
                placeholder="Viết ghi chú mới..."
                className="w-full resize-none rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-none"
              />
              <button
                type="submit"
                disabled={!noteDraft.trim()}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full bg-primary px-5 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Lưu ghi chú
              </button>
            </form>
          </section>

          {/* Card Mục lục bài học */}
          <section className="rounded-xl border border-border bg-background p-6">
            <h2 className="font-heading text-base font-semibold tracking-[-0.02em] text-foreground">
              Mục lục bài học
            </h2>
            <nav aria-label="Mục lục bài học" className="mt-3">
              <ul className="divide-y divide-border">
                {tableOfContents.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        document.getElementById(item.id)?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }}
                      className="block py-2.5 text-[13px] text-foreground-soft transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </section>
        </aside>
      </div>
    </div>
  );
}
