import { useEffect, useState } from 'react';
import { Check, Folder, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/types/api';
import {
  useAddSetToFolderMutation,
  useRemoveSetFromFolderMutation,
} from '../foldersApi';
import type { FolderItem, StudySetSummary } from '../types';

interface MoveToFolderDialogProps {
  studySet: StudySetSummary | null;
  folders: FolderItem[];
  onClose: () => void;
  onCreateFolderClick: () => void;
}

export function MoveToFolderDialog({
  studySet,
  folders,
  onClose,
  onCreateFolderClick,
}: MoveToFolderDialogProps) {
  const [addSetToFolder] = useAddSetToFolderMutation();
  const [removeSetFromFolder] = useRemoveSetFromFolderMutation();
  const [pendingFolderId, setPendingFolderId] = useState<string | null>(null);
  const [localFolderIds, setLocalFolderIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (studySet) {
      setLocalFolderIds(new Set(studySet.folders.map((folder) => folder.id)));
    }
  }, [studySet]);

  useEffect(() => {
    if (!studySet) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !pendingFolderId) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [studySet, pendingFolderId, onClose]);

  if (!studySet) return null;

  const handleToggleFolder = async (folder: FolderItem) => {
    if (pendingFolderId) return;
    const isIncluded = localFolderIds.has(folder.id);
    setPendingFolderId(folder.id);

    try {
      if (isIncluded) {
        await removeSetFromFolder({
          folderId: folder.id,
          setId: studySet.id,
        }).unwrap();
        setLocalFolderIds((prev) => {
          const next = new Set(prev);
          next.delete(folder.id);
          return next;
        });
        toast.success(`Đã gỡ khỏi thư mục "${folder.name}"`);
      } else {
        await addSetToFolder({
          folderId: folder.id,
          setId: studySet.id,
        }).unwrap();
        setLocalFolderIds((prev) => new Set(prev).add(folder.id));
        toast.success(`Đã thêm vào thư mục "${folder.name}"`);
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật thư mục'));
    } finally {
      setPendingFolderId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-[1px]"
      onClick={() => {
        if (!pendingFolderId) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="move-folder-title"
        className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="move-folder-title"
              className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground"
            >
              Sắp xếp vào thư mục
            </h2>
            <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
              Bộ thẻ: {studySet.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-gallery hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 max-h-72 space-y-2 overflow-y-auto pr-1">
          {folders.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-canvas px-4 py-6 text-center">
              <p className="text-sm text-foreground-soft">
                Bạn chưa có thư mục nào.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCreateFolderClick();
                }}
                className="mt-3 cursor-pointer rounded-full border border-border bg-background px-4 py-1.5 text-xs font-medium text-foreground hover:bg-gallery"
              >
                + Tạo thư mục đầu tiên
              </button>
            </div>
          ) : (
            folders.map((folder) => {
              const isSelected = localFolderIds.has(folder.id);
              const isLoading = pendingFolderId === folder.id;

              return (
                <button
                  key={folder.id}
                  type="button"
                  disabled={Boolean(pendingFolderId)}
                  onClick={() => void handleToggleFolder(folder)}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors',
                    isSelected
                      ? 'border-foreground bg-canvas'
                      : 'border-border bg-background hover:border-border-strong',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Folder
                      className="size-4 shrink-0 text-foreground-soft"
                      strokeWidth={1.7}
                    />
                    <span className="truncate text-[13px] font-medium text-foreground">
                      {folder.name}
                    </span>
                  </div>

                  <span
                    className={cn(
                      'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                      isSelected
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border-strong bg-background',
                    )}
                  >
                    {isLoading ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : isSelected ? (
                      <Check className="size-3" strokeWidth={2.5} />
                    ) : null}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full bg-primary px-5 py-2 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
