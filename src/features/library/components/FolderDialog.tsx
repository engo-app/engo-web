import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { FolderItem } from '../types';

interface FolderDialogProps {
  open: boolean;
  editingFolder: FolderItem | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: { name: string; description?: string }) => Promise<void>;
}

export function FolderDialog({
  open,
  editingFolder,
  isSubmitting,
  onClose,
  onSubmit,
}: FolderDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(editingFolder?.name ?? '');
      setDescription(editingFolder?.description ?? '');
      setError(null);
    }
  }, [open, editingFolder]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isSubmitting, onClose]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Vui lòng nhập tên thư mục');
      return;
    }
    if (trimmedName.length > 120) {
      setError('Tên thư mục tối đa 120 ký tự');
      return;
    }

    setError(null);
    await onSubmit({
      name: trimmedName,
      description: editingFolder
        ? description.trim()
        : description.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-[1px]"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="folder-dialog-title"
        className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2
            id="folder-dialog-title"
            className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground"
          >
            {editingFolder ? 'Chỉnh sửa thư mục' : 'Tạo thư mục mới'}
          </h2>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-gallery hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="folder-name"
              className="block text-[13px] font-medium text-foreground"
            >
              Tên thư mục <span className="text-destructive">*</span>
            </label>
            <Input
              id="folder-name"
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ví dụ: Ôn thi TOEIC, Tiếng Anh công sở..."
              maxLength={120}
              disabled={isSubmitting}
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="folder-description"
              className="block text-[13px] font-medium text-foreground"
            >
              Mô tả (tùy chọn)
            </label>
            <textarea
              id="folder-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Ghi chú ngắn về các bộ thẻ trong thư mục này..."
              maxLength={500}
              disabled={isSubmitting}
              className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:outline-none disabled:opacity-50"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="cursor-pointer rounded-full border border-border bg-background px-4 py-2 text-[13px] font-medium text-foreground transition-colors hover:bg-gallery disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-5 py-2 text-[13px] font-medium text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
              {editingFolder ? 'Lưu thay đổi' : 'Tạo thư mục'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
