import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Trash2, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { GrammarMiniQuiz } from './components/GrammarMiniQuiz';
import { GrammarTimeline } from './components/GrammarTimeline';
import { getMockGrammarLesson } from './data/mockGrammarLessons';

const TABLE_OF_CONTENTS = [
  { id: 'timeline', label: 'Sơ đồ dòng thời gian' },
  { id: 'formulas', label: 'Công thức' },
  { id: 'usages', label: 'Cách dùng chính' },
  { id: 'signals', label: 'Dấu hiệu nhận biết' },
  { id: 'mistakes', label: 'Lỗi thường gặp' },
  { id: 'quiz', label: 'Bài tập cuối bài' },
] as const;

export function GrammarLessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const lesson = getMockGrammarLesson(slug ?? 'present-perfect');

  const [isCompleted, setIsCompleted] = useState(false);
  const [notes, setNotes] = useState<string[]>(lesson.initialNotes);
  const [noteDraft, setNoteDraft] = useState('');
  const [quizOpen, setQuizOpen] = useState(false);

  useEffect(() => {
    setIsCompleted(false);
    setNotes(lesson.initialNotes);
    setNoteDraft('');
    setQuizOpen(false);
  }, [lesson.slug, lesson.initialNotes]);

  const handleToggleComplete = () => {
    setIsCompleted((prev) => {
      const next = !prev;
      toast.success(
        next ? 'Đã đánh dấu hoàn thành bài học!' : 'Đã bỏ đánh dấu hoàn thành',
      );
      return next;
    });
  };

  const handleAddNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    setNotes((prev) => [...prev, trimmed]);
    setNoteDraft('');
    toast.success('Đã lưu ghi chú cho bài học');
  };

  const handleRemoveNote = (indexToRemove: number) => {
    setNotes((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleOpenQuiz = () => {
    setQuizOpen(true);
    window.setTimeout(() => {
      document
        .getElementById('quiz')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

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
            <span>{lesson.categoryTitle}</span>
          </nav>

          {/* Tiêu đề bài học + công thức ngắn + nút Đánh dấu đã học */}
          <header className="mt-3 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[32px] sm:leading-[38px]">
                {lesson.title}
              </h1>
              <span className="rounded-full border border-border bg-canvas px-3.5 py-1 text-[13px] font-medium text-foreground-soft">
                {lesson.shortFormula}
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleComplete}
              className={cn(
                'inline-flex h-9 w-fit shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[13px] font-medium whitespace-nowrap transition-colors',
                isCompleted
                  ? 'border-ok/30 bg-ok/5 text-ok'
                  : 'border-border bg-background text-foreground hover:border-border-strong hover:bg-canvas',
              )}
            >
              {isCompleted && <Check className="size-4" strokeWidth={2} />}
              <span>{isCompleted ? 'Đã học' : 'Đánh dấu đã học'}</span>
            </button>
          </header>

          {/* 1. Sơ đồ dòng thời gian SVG */}
          <section
            id="timeline"
            className="scroll-mt-20 border-b border-border py-7"
          >
            <h2 className="mb-4 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
              Sơ đồ dòng thời gian
            </h2>
            <GrammarTimeline
              timeline={lesson.timeline}
              lessonTitle={lesson.title}
            />
          </section>

          {/* 2. Công thức (Khẳng định / Phủ định / Nghi vấn) */}
          <section
            id="formulas"
            className="scroll-mt-20 border-b border-border py-7"
          >
            <h2 className="mb-4 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
              Công thức
            </h2>
            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
              {lesson.formulas.map((formula) => (
                <div
                  key={formula.kind}
                  className="flex flex-col gap-2 bg-background px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-canvas text-xs font-semibold text-foreground-soft">
                      {formula.symbol}
                    </span>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        {formula.label}
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        {formula.structure}
                      </p>
                    </div>
                  </div>
                  <p className="pl-9 text-xs text-muted-foreground sm:pl-0 sm:text-right">
                    {formula.example}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Cách dùng chính */}
          <section
            id="usages"
            className="scroll-mt-20 border-b border-border py-7"
          >
            <h2 className="mb-5 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
              Cách dùng chính
            </h2>
            <ol className="space-y-5">
              {lesson.usages.map((usage, index) => (
                <li key={usage.title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-canvas text-xs font-medium text-foreground-soft tabular-nums">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {usage.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed">
                      <span className="font-medium text-foreground">
                        {usage.exampleEn}
                      </span>{' '}
                      <span className="text-muted-foreground">
                        ({usage.exampleVi})
                      </span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* 4. Dấu hiệu nhận biết */}
          <section
            id="signals"
            className="scroll-mt-20 border-b border-border py-7"
          >
            <h2 className="mb-4 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
              Dấu hiệu nhận biết
            </h2>
            <div className="flex flex-wrap gap-2">
              {lesson.signals.map((signal) => (
                <span
                  key={signal}
                  className="rounded-full border border-border bg-background px-3.5 py-1.5 text-sm text-foreground"
                >
                  {signal}
                </span>
              ))}
            </div>
          </section>

          {/* 5. Lỗi thường gặp */}
          <section
            id="mistakes"
            className="scroll-mt-20 border-b border-border py-7"
          >
            <h2 className="mb-4 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
              Lỗi thường gặp
            </h2>
            <div className="space-y-4">
              {lesson.mistakes.map((mistake) => (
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
                      <span>{mistake.correct}</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {mistake.note}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Bài tập mini cuối bài */}
          <section id="quiz" className="scroll-mt-20 pt-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-[20px]">
                  Bài tập cuối bài
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
                  Kiểm tra nhanh kiến thức bài này ({lesson.quiz.length} câu
                  trắc nghiệm)
                </p>
              </div>

              {!quizOpen && (
                <button
                  type="button"
                  onClick={handleOpenQuiz}
                  className="inline-flex h-10 w-fit shrink-0 cursor-pointer items-center gap-2 rounded-full bg-brand px-5 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-brand-hover"
                >
                  <span>Làm bài tập ngay</span>
                  <ArrowRight className="size-4 shrink-0" strokeWidth={1.8} />
                </button>
              )}
            </div>

            {quizOpen && (
              <div className="mt-5">
                <GrammarMiniQuiz key={lesson.slug} questions={lesson.quiz} />
              </div>
            )}
          </section>
        </article>

        {/* Cột phải: Ghi chú của bạn + Mục lục bài học */}
        <aside className="space-y-6 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
          {' '}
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
                {TABLE_OF_CONTENTS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        if (item.id === 'quiz') {
                          handleOpenQuiz();
                          return;
                        }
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
