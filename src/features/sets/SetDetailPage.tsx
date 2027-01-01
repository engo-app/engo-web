import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Pencil,
  RotateCcw,
  Share2,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  useDeleteSetMutation,
  useGetSetByIdQuery,
} from '@/features/library/setsApi';
import type { StudySetDetail } from '@/features/library/types';
import { useToggleCardStarMutation } from '@/features/study/studyApi';
import type { TtsAccent } from '@/features/study/utils/tts';
import { useGetMeQuery } from '@/features/user/meApi';
import { getApiErrorMessage } from '@/types/api';
import { SetDetailSkeleton } from './components/SetDetailSkeleton';
import { SetMiniFlashcard } from './components/SetMiniFlashcard';
import { SetModeGrid } from './components/SetModeGrid';
import { SetTermList } from './components/SetTermList';

export interface SetDetailViewProps {
  studySet: StudySetDetail;
  accent?: TtsAccent;
  starredMap: Record<string, boolean>;
  isDeleting?: boolean;
  onToggleStar: (cardId: string) => void;
  onShare: () => void;
  onConfirmDelete?: () => void;
}

export function SetDetailView({
  studySet,
  accent = 'US',
  starredMap,
  isDeleting = false,
  onToggleStar,
  onShare,
  onConfirmDelete,
}: SetDetailViewProps) {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const visibilityLabel =
    studySet.visibility === 'PUBLIC' ? 'Công khai' : 'Riêng tư';
  const progressPercent = Math.min(
    100,
    Math.max(0, studySet.progressPercent ?? 0),
  );
  const hasMasteryInfo = typeof studySet.masteredCount === 'number';
  const secondaryMeta = [
    `${studySet.cardCount} thẻ`,
    visibilityLabel,
    studySet.owner?.username ? `@${studySet.owner.username}` : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-[1120px] space-y-6 px-4 py-8 sm:px-6">
      {/* Back link + Header */}
      <header className="space-y-3">
        <Link
          to="/library"
          className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft
            className="size-3.5 transition-transform group-hover:-translate-x-0.5"
            strokeWidth={1.8}
          />
          Thư viện
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-2">
            <h1 className="font-heading text-2xl font-semibold tracking-[-0.025em] break-words text-foreground sm:text-[28px]">
              {studySet.title}
            </h1>

            {studySet.description && (
              <p className="max-w-[680px] text-sm leading-relaxed text-foreground-soft">
                {studySet.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs tabular-nums">
              {studySet.cefrLevel && (
                <span className="inline-flex items-center rounded-full border border-border bg-background px-2.5 py-0.5 font-medium text-foreground">
                  {studySet.cefrLevel}
                </span>
              )}

              {hasMasteryInfo && (
                <span
                  className={
                    progressPercent === 100
                      ? 'inline-flex items-center rounded-full border border-ok/30 bg-ok/10 px-2.5 py-0.5 font-medium text-ok'
                      : progressPercent > 0
                        ? 'inline-flex items-center rounded-full border border-brand/25 bg-brand-soft px-2.5 py-0.5 font-medium text-brand'
                        : 'inline-flex items-center rounded-full border border-border bg-canvas px-2.5 py-0.5 font-medium text-muted-foreground'
                  }
                >
                  {(studySet.masteredCount ?? 0) > 0 ||
                  (studySet.learningCount ?? 0) === 0
                    ? `${studySet.masteredCount}/${studySet.cardCount} đã thuộc`
                    : `${studySet.learningCount}/${studySet.cardCount} đang học`}{' '}
                  · {progressPercent}%
                </span>
              )}

              <span className="text-muted-foreground">
                {secondaryMeta.join(' · ')}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {studySet.isOwner && (
              <Link
                to={`/sets/${studySet.id}/edit`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-gallery"
              >
                <Pencil className="size-3.5" strokeWidth={1.7} />
                Chỉnh sửa
              </Link>
            )}

            <button
              type="button"
              onClick={onShare}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-gallery"
            >
              <Share2 className="size-3.5" strokeWidth={1.7} />
              Chia sẻ
            </button>

            {studySet.isOwner && onConfirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                aria-label="Xóa bộ thẻ"
                title="Xóa bộ thẻ"
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-destructive transition-colors hover:border-destructive/40 hover:bg-destructive/5"
              >
                <Trash2 className="size-3.5" strokeWidth={1.7} />
                <span className="hidden sm:inline">Xóa</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 4 thẻ chọn chế độ học */}
      <SetModeGrid setId={studySet.id} cardCount={studySet.cards.length} />

      {/* Thẻ xem nhanh lật mặt */}
      <SetMiniFlashcard cards={studySet.cards} accent={accent} />

      {/* Danh sách thuật ngữ */}
      <SetTermList
        cards={studySet.cards}
        starredMap={starredMap}
        accent={accent}
        onToggleStar={onToggleStar}
      />

      {/* Hộp thoại xác nhận xóa bộ thẻ */}
      {confirmDeleteOpen && onConfirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-set-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-[400px] rounded-2xl border border-border bg-background p-6 shadow-xl">
            <h2
              id="delete-set-title"
              className="font-heading text-lg font-semibold text-foreground"
            >
              Xóa bộ thẻ này?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Bộ thẻ{' '}
              <strong className="text-foreground">“{studySet.title}”</strong> sẽ
              bị xóa khỏi thư viện của bạn. Hành động này không thể hoàn tác.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setConfirmDeleteOpen(false)}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:bg-gallery disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={onConfirmDelete}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-destructive px-4 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isDeleting ? 'Đang xóa...' : 'Xác nhận xóa'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: me } = useGetMeQuery();
  const {
    data: studySet,
    isLoading,
    isError,
    isFetching,
    error,
    refetch,
  } = useGetSetByIdQuery(id ?? '', { skip: !id });

  const [toggleCardStar] = useToggleCardStarMutation();
  const [deleteSet, { isLoading: isDeleting }] = useDeleteSetMutation();

  const [starredOverrides, setStarredOverrides] = useState<
    Record<string, boolean>
  >({});

  const starredMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const card of studySet?.cards ?? []) {
      map[card.id] = starredOverrides[card.id] ?? Boolean(card.isStarred);
    }
    return map;
  }, [studySet?.cards, starredOverrides]);

  const accent: TtsAccent = me?.profile?.ttsVoice ?? 'US';

  const handleToggleStar = async (cardId: string) => {
    const prevValue = Boolean(starredMap[cardId]);
    setStarredOverrides((prev) => ({ ...prev, [cardId]: !prevValue }));

    try {
      const updated = await toggleCardStar(cardId).unwrap();
      setStarredOverrides((prev) => ({
        ...prev,
        [cardId]: updated.isStarred,
      }));
    } catch (err) {
      setStarredOverrides((prev) => ({ ...prev, [cardId]: prevValue }));
      toast.error(getApiErrorMessage(err, 'Không thể cập nhật đánh dấu sao.'));
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Đã sao chép liên kết bộ thẻ');
    } catch {
      toast.info(
        'Không thể tự sao chép, bạn hãy copy đường dẫn trên trình duyệt nhé.',
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!studySet) return;
    try {
      await deleteSet(studySet.id).unwrap();
      toast.success('Đã xóa bộ thẻ');
      void navigate('/library', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể xóa bộ thẻ.'));
    }
  };

  if (!id || isError) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-[#fecaca] bg-[#fef2f2] text-destructive">
          <AlertCircle className="size-6" strokeWidth={1.8} />
        </div>
        <h1 className="mt-4 font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
          Không thể mở bộ thẻ
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {getApiErrorMessage(
            error,
            'Bộ thẻ có thể đã bị xóa hoặc bạn chưa có quyền truy cập.',
          )}
        </p>
        <div className="mt-6 flex items-center gap-3">
          {id && (
            <button
              type="button"
              disabled={isFetching}
              onClick={() => void refetch()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <RotateCcw className="size-4" />
              Thử lại
            </button>
          )}
          <Link
            to="/library"
            className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
          >
            Về Thư viện
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading || !studySet) {
    return <SetDetailSkeleton />;
  }

  return (
    <SetDetailView
      studySet={studySet}
      accent={accent}
      starredMap={starredMap}
      isDeleting={isDeleting}
      onToggleStar={(cardId) => void handleToggleStar(cardId)}
      onShare={() => void handleShare()}
      onConfirmDelete={
        studySet.isOwner ? () => void handleConfirmDelete() : undefined
      }
    />
  );
}
