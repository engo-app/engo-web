import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Folder,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/types/api';
import { ConfirmDeleteDialog } from './components/ConfirmDeleteDialog';
import { FolderDialog } from './components/FolderDialog';
import {
  LibraryItemRow,
  type LibraryRowItem,
} from './components/LibraryItemRow';
import { MoveToFolderDialog } from './components/MoveToFolderDialog';
import {
  useCreateFolderMutation,
  useDeleteFolderMutation,
  useGetFoldersQuery,
  useUpdateFolderMutation,
} from './foldersApi';
import { useDeleteQuizMutation, useGetQuizzesQuery } from './quizzesApi';
import { useDeleteSetMutation, useGetSetsQuery } from './setsApi';
import type { FolderItem, StudySetSummary } from './types';

type LibraryTab = 'all' | 'sets' | 'quizzes' | 'folders';
type SortOption = 'recent' | 'title' | 'size';

type DeleteTarget =
  | { kind: 'folder'; id: string; title: string }
  | { kind: 'set'; id: string; title: string }
  | { kind: 'quiz'; id: string; title: string };

const LIBRARY_TABS: ReadonlyArray<{ id: LibraryTab; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'sets', label: 'Bộ thẻ' },
  { id: 'quizzes', label: 'Bộ đề' },
  { id: 'folders', label: 'Thư mục' },
];

function LibraryListSkeleton() {
  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
      {[1, 2, 3, 4].map((index) => (
        <div
          key={index}
          className="flex items-center justify-between px-6 py-4"
        >
          <div className="space-y-2">
            <div className="h-4 w-56 animate-pulse rounded bg-gallery" />
            <div className="h-3 w-36 animate-pulse rounded bg-gallery" />
          </div>
          <div className="h-8 w-16 animate-pulse rounded-full bg-gallery" />
        </div>
      ))}
    </div>
  );
}

export function LibraryPage() {
  const [activeTab, setActiveTab] = useState<LibraryTab>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);

  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<FolderItem | null>(null);
  const [movingSet, setMovingSet] = useState<StudySetSummary | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  // Debounce 300ms cho ô tìm kiếm (tránh gọi API liên tục khi đang gõ)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const {
    data: folders = [],
    isLoading: isLoadingFolders,
    isError: isFoldersError,
  } = useGetFoldersQuery();

  const {
    data: setsData,
    isLoading: isLoadingSets,
    isError: isSetsError,
  } = useGetSetsQuery({
    search: debouncedSearch || undefined,
    folderId: selectedFolderId || undefined,
    limit: 50,
  });

  const {
    data: quizzesData,
    isLoading: isLoadingQuizzes,
    isError: isQuizzesError,
  } = useGetQuizzesQuery({
    search: debouncedSearch || undefined,
    limit: 50,
  });

  const [createFolder, { isLoading: isCreatingFolder }] =
    useCreateFolderMutation();
  const [updateFolder, { isLoading: isUpdatingFolder }] =
    useUpdateFolderMutation();
  const [deleteFolder, { isLoading: isDeletingFolder }] =
    useDeleteFolderMutation();
  const [deleteSet, { isLoading: isDeletingSet }] = useDeleteSetMutation();
  const [deleteQuiz, { isLoading: isDeletingQuiz }] = useDeleteQuizMutation();

  const sets = setsData?.items ?? [];
  const quizzes = quizzesData?.items ?? [];
  const totalSets = setsData?.meta.total ?? 0;
  const totalQuizzes = quizzesData?.meta.total ?? 0;

  const selectedFolder = useMemo(
    () => folders.find((folder) => folder.id === selectedFolderId) ?? null,
    [folders, selectedFolderId],
  );

  const filteredFolders = useMemo(() => {
    if (!debouncedSearch) return folders;
    const keyword = debouncedSearch.toLowerCase();
    return folders.filter(
      (folder) =>
        folder.name.toLowerCase().includes(keyword) ||
        (folder.description?.toLowerCase().includes(keyword) ?? false),
    );
  }, [folders, debouncedSearch]);

  const combinedItems = useMemo<LibraryRowItem[]>(() => {
    const list: LibraryRowItem[] = [];

    if (activeTab === 'all' || activeTab === 'sets') {
      sets.forEach((set) => list.push({ kind: 'set', data: set }));
    }

    if ((activeTab === 'all' || activeTab === 'quizzes') && !selectedFolderId) {
      quizzes.forEach((quiz) => list.push({ kind: 'quiz', data: quiz }));
    }

    return list.sort((a, b) => {
      if (sortBy === 'title') {
        return a.data.title.localeCompare(b.data.title, 'vi');
      }
      if (sortBy === 'size') {
        const sizeA =
          a.kind === 'set' ? a.data.cardCount : a.data.questionCount;
        const sizeB =
          b.kind === 'set' ? b.data.cardCount : b.data.questionCount;
        return sizeB - sizeA;
      }
      return (
        new Date(b.data.updatedAt).getTime() -
        new Date(a.data.updatedAt).getTime()
      );
    });
  }, [activeTab, sets, quizzes, selectedFolderId, sortBy]);

  const handleFolderSubmit = async (values: {
    name: string;
    description?: string;
  }) => {
    try {
      if (editingFolder) {
        await updateFolder({ id: editingFolder.id, ...values }).unwrap();
        toast.success('Đã cập nhật thư mục');
      } else {
        await createFolder(values).unwrap();
        toast.success('Đã tạo thư mục mới');
      }
      setFolderDialogOpen(false);
      setEditingFolder(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể lưu thư mục'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      if (deleteTarget.kind === 'folder') {
        await deleteFolder(deleteTarget.id).unwrap();
        if (selectedFolderId === deleteTarget.id) {
          setSelectedFolderId(null);
        }
        toast.success('Đã xóa thư mục');
      } else if (deleteTarget.kind === 'set') {
        await deleteSet(deleteTarget.id).unwrap();
        toast.success('Đã xóa bộ thẻ');
      } else {
        await deleteQuiz(deleteTarget.id).unwrap();
        toast.success('Đã xóa bộ đề trắc nghiệm');
      }
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Xóa thất bại. Vui lòng thử lại.'));
    }
  };

  const isLoadingList =
    activeTab === 'folders'
      ? isLoadingFolders
      : isLoadingSets || isLoadingQuizzes;

  const hasApiError = isFoldersError || isSetsError || isQuizzesError;

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-10">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-[26px] leading-[1.18] font-semibold tracking-[-0.03em] text-foreground sm:text-[32px]">
            Thư viện của tôi
          </h1>
          <p className="mt-1 text-sm text-foreground-soft tabular-nums">
            {totalSets} bộ thẻ · {totalQuizzes} bộ đề · {folders.length} thư mục
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setEditingFolder(null);
              setFolderDialogOpen(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-[13px] font-medium tracking-[-0.01em] text-foreground transition-colors hover:border-border-strong hover:bg-gallery"
          >
            <Plus className="size-3.5" strokeWidth={1.8} />
            Thư mục mới
          </button>

          <Link
            to={activeTab === 'quizzes' ? '/quizzes/new' : '/sets/new'}
            className={buttonVariants({ variant: 'brand' })}
          >
            <Plus className="size-3.5" strokeWidth={1.8} />
            {activeTab === 'quizzes' ? 'Tạo bộ đề' : 'Tạo bộ thẻ'}
          </Link>
        </div>
      </section>

      {/* Filter Tabs + Search + Sort */}
      <section className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div
          role="tablist"
          aria-label="Lọc thư viện"
          className="inline-flex w-fit flex-wrap items-center gap-1 rounded-full bg-track-pill p-1"
        >
          {LIBRARY_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'quizzes' || tab.id === 'folders') {
                    setSelectedFolderId(null);
                  }
                }}
                className={cn(
                  'cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground-soft hover:text-foreground',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.7}
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Tìm trong thư viện..."
              className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/15 focus:outline-none"
            />
          </div>

          {activeTab !== 'folders' && (
            <select
              aria-label="Sắp xếp học phần"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              className="h-10 cursor-pointer rounded-lg border border-input bg-background px-3 text-[13px] font-medium text-foreground focus:border-ring focus:outline-none"
            >
              <option value="recent">Gần đây nhất</option>
              <option value="title">Tên A – Z</option>
              <option value="size">Nhiều thẻ nhất</option>
            </select>
          )}
        </div>
      </section>

      {hasApiError && (
        <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          Không thể tải đầy đủ dữ liệu thư viện. Vui lòng kiểm tra kết nối máy
          chủ và thử tải lại trang.
        </div>
      )}

      {/* Folders Quick Strip (hiển thị trên tab Tất cả & Bộ thẻ theo Figma Frame 04) */}
      {(activeTab === 'all' || activeTab === 'sets') && folders.length > 0 && (
        <section className="mt-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {folders.map((folder) => {
              const isSelected = selectedFolderId === folder.id;
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() =>
                    setSelectedFolderId((prev) =>
                      prev === folder.id ? null : folder.id,
                    )
                  }
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors',
                    isSelected
                      ? 'border-foreground bg-background ring-1 ring-foreground'
                      : 'border-border bg-background hover:border-border-strong',
                  )}
                >
                  <Folder
                    className="size-4 shrink-0 text-foreground-soft"
                    strokeWidth={1.7}
                  />
                  <span className="truncate text-[13px] font-medium tracking-[-0.01em] text-foreground tabular-nums">
                    {folder.name} ({folder.setCount})
                  </span>
                </button>
              );
            })}
          </div>

          {selectedFolder && (
            <div className="mt-3 flex items-center gap-2 text-xs text-foreground-soft">
              <span>
                Đang lọc theo thư mục:{' '}
                <strong className="text-foreground">
                  {selectedFolder.name}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedFolderId(null)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 text-foreground hover:bg-gallery"
              >
                <X className="size-3" />
                Bỏ lọc
              </button>
            </div>
          )}
        </section>
      )}

      {/* Main Content Area */}
      <section className="mt-6">
        {activeTab === 'folders' ? (
          isLoadingFolders ? (
            <LibraryListSkeleton />
          ) : filteredFolders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background px-6 py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-gallery text-foreground-soft">
                <Folder className="size-5" strokeWidth={1.7} />
              </div>
              <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
                {debouncedSearch
                  ? 'Không tìm thấy thư mục phù hợp'
                  : 'Chưa có thư mục nào'}
              </h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Gom các bộ thẻ cùng chủ đề vào thư mục để quản lý thư viện gọn
                gàng hơn.
              </p>
              {!debouncedSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingFolder(null);
                    setFolderDialogOpen(true);
                  }}
                  className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand px-5 py-2 text-[13px] font-medium text-brand-foreground hover:bg-brand-hover"
                >
                  <Plus className="size-3.5" />
                  Tạo thư mục đầu tiên
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
              {filteredFolders.map((folder) => (
                <div
                  key={folder.id}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-canvas/70 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFolderId(folder.id);
                      setActiveTab('sets');
                    }}
                    className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
                  >
                    <Folder
                      className="mt-0.5 size-4 shrink-0 text-foreground-soft"
                      strokeWidth={1.7}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium text-foreground">
                        {folder.name}
                      </p>
                      <p className="mt-0.5 text-xs text-foreground-soft tabular-nums">
                        {folder.setCount} bộ thẻ
                        {folder.description ? ` · ${folder.description}` : ''}
                      </p>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFolder(folder);
                        setFolderDialogOpen(true);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-gallery"
                    >
                      <Pencil className="size-3" />
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          kind: 'folder',
                          id: folder.id,
                          title: folder.name,
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-3" />
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : isLoadingList ? (
          <LibraryListSkeleton />
        ) : combinedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background px-6 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-gallery text-foreground-soft">
              <BookOpen className="size-5" strokeWidth={1.7} />
            </div>
            <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
              {debouncedSearch || selectedFolder
                ? 'Không tìm thấy học phần nào phù hợp'
                : 'Thư viện của bạn còn trống'}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {debouncedSearch || selectedFolder
                ? 'Thử đổi từ khóa tìm kiếm hoặc bỏ lọc thư mục để xem toàn bộ học phần.'
                : 'Bắt đầu tạo bộ thẻ từ vựng đầu tiên để học với Flashcards, Trắc nghiệm và SRS.'}
            </p>
            {!debouncedSearch && !selectedFolder && (
              <Link
                to={activeTab === 'quizzes' ? '/quizzes/new' : '/sets/new'}
                className={`${buttonVariants({ variant: 'brand' })} mt-5`}
              >
                <Plus className="size-3.5" />
                {activeTab === 'quizzes'
                  ? 'Tạo bộ đề đầu tiên'
                  : 'Tạo bộ thẻ đầu tiên'}
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border bg-background">
            {combinedItems.map((item) => (
              <LibraryItemRow
                key={`${item.kind}-${item.data.id}`}
                item={item}
                onMoveToFolder={
                  item.kind === 'set' ? (set) => setMovingSet(set) : undefined
                }
                onDelete={(target) =>
                  setDeleteTarget({
                    kind: target.kind,
                    id: target.data.id,
                    title: target.data.title,
                  })
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Dialogs */}
      <FolderDialog
        open={folderDialogOpen}
        editingFolder={editingFolder}
        isSubmitting={isCreatingFolder || isUpdatingFolder}
        onClose={() => {
          setFolderDialogOpen(false);
          setEditingFolder(null);
        }}
        onSubmit={handleFolderSubmit}
      />

      <MoveToFolderDialog
        studySet={movingSet}
        folders={folders}
        onClose={() => setMovingSet(null)}
        onCreateFolderClick={() => {
          setEditingFolder(null);
          setFolderDialogOpen(true);
        }}
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title={
          deleteTarget?.kind === 'folder'
            ? 'Xóa thư mục này?'
            : deleteTarget?.kind === 'quiz'
              ? 'Xóa bộ đề trắc nghiệm?'
              : 'Xóa bộ thẻ từ vựng?'
        }
        description={
          deleteTarget?.kind === 'folder'
            ? `Thư mục "${deleteTarget.title}" sẽ bị xóa. Các bộ thẻ bên trong vẫn được giữ nguyên trong Thư viện.`
            : `Học phần "${deleteTarget?.title ?? ''}" sẽ bị xóa khỏi Thư viện của bạn.`
        }
        isDeleting={isDeletingFolder || isDeletingSet || isDeletingQuiz}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
