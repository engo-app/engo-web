import { useEffect, useRef, useState } from 'react';
import { FolderInput, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { QuizSummary, StudySetSummary } from '../types';

export type LibraryRowItem =
  { kind: 'set'; data: StudySetSummary } | { kind: 'quiz'; data: QuizSummary };

interface LibraryItemRowProps {
  item: LibraryRowItem;
  onMoveToFolder?: (studySet: StudySetSummary) => void;
  onDelete: (item: LibraryRowItem) => void;
}

export function LibraryItemRow({
  item,
  onMoveToFolder,
  onDelete,
}: LibraryItemRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const isSet = item.kind === 'set';
  const visibilityLabel =
    item.data.visibility === 'PUBLIC' ? 'Công khai' : 'Riêng tư';

  const detailPath = isSet
    ? `/sets/${item.data.id}`
    : `/quizzes/${item.data.id}`;
  const editPath = isSet
    ? `/sets/${item.data.id}/edit`
    : `/quizzes/${item.data.id}/edit`;
  const actionLabel = isSet ? 'Học' : 'Làm bài';

  const subtitle = isSet
    ? `${item.data.cardCount} thẻ · ${visibilityLabel}${
        item.data.cefrLevel ? ` · ${item.data.cefrLevel}` : ''
      }`
    : `Bộ đề · ${item.data.questionCount} câu · ${visibilityLabel}`;

  return (
    <div className="flex flex-col gap-3 px-5 py-4 transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-canvas/70 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="min-w-0 flex-1">
        <Link
          to={detailPath}
          className="block truncate text-[14px] font-medium tracking-[-0.01em] text-foreground transition-colors hover:text-brand"
        >
          {item.data.title}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-foreground-soft tabular-nums">
          <span>{subtitle}</span>
          {isSet &&
            item.data.folders.map((folder) => (
              <span
                key={folder.id}
                className="rounded-full border border-border bg-canvas px-2 py-0.5 text-[11px] text-muted-foreground"
              >
                {folder.name}
              </span>
            ))}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
        {isSet &&
          (() => {
            const percent = Math.min(
              100,
              Math.max(0, item.data.progressPercent ?? 0),
            );
            const mastered = item.data.masteredCount ?? 0;
            const learning = item.data.learningCount ?? 0;
            const progressLabel =
              mastered > 0 || learning === 0
                ? `${mastered}/${item.data.cardCount} đã thuộc`
                : `${learning}/${item.data.cardCount} đang học`;
            const isDone = percent === 100;
            const barColor = isDone ? 'bg-ok' : 'bg-brand';

            return (
              <div className="flex w-32 flex-col gap-1.5">
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-muted-foreground">{progressLabel}</span>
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

        <div className="flex items-center gap-2">
          <Link
            to={detailPath}
            className="inline-flex items-center justify-center rounded-full border border-border bg-background px-4 py-1.5 text-[13px] font-medium tracking-[-0.01em] text-foreground transition-colors hover:border-border-strong hover:bg-gallery"
          >
            {actionLabel}
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-label="Tùy chọn"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
            >
              <MoreHorizontal className="size-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 z-20 mt-1.5 w-48 rounded-xl border border-border bg-background p-1.5 shadow-lg">
                <Link
                  to={editPath}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-foreground transition-colors hover:bg-gallery"
                >
                  <Pencil className="size-3.5 text-muted-foreground" />
                  Chỉnh sửa
                </Link>

                {isSet && onMoveToFolder && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onMoveToFolder(item.data);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-foreground transition-colors hover:bg-gallery"
                  >
                    <FolderInput className="size-3.5 text-muted-foreground" />
                    Sắp xếp thư mục
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(item);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-destructive transition-colors hover:bg-destructive/10"
                >
                  <Trash2 className="size-3.5" />
                  Xóa {isSet ? 'bộ thẻ' : 'bộ đề'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
