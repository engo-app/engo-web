import { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import type { CardFormItem } from '../schemas/setEditorSchema';

interface BulkImportDialogProps {
  open: boolean;
  onClose: () => void;
  onImport: (cards: CardFormItem[]) => void;
}

function parseBulkLines(rawText: string): CardFormItem[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const parsed: CardFormItem[] = [];

  for (const line of lines) {
    // Ưu tiên tách bằng Tab, sau đó " - ", cuối cùng dấu phẩy ","
    let parts: string[] = [];
    if (line.includes('\t')) {
      parts = line.split('\t');
    } else if (line.includes(' - ')) {
      parts = line.split(' - ');
    } else if (line.includes(',')) {
      parts = line.split(',');
    }

    const term = parts[0]?.trim() ?? '';
    const definition = parts[1]?.trim() ?? '';
    const ipa = parts[2]?.trim() ?? '';
    const exampleSentence = parts[3]?.trim() ?? '';

    if (term && definition) {
      parsed.push({
        term,
        definition,
        ipa,
        partOfSpeech: '',
        exampleSentence,
      });
    }
  }

  return parsed;
}

export function BulkImportDialog({
  open,
  onClose,
  onImport,
}: BulkImportDialogProps) {
  const [rawText, setRawText] = useState('');

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const previewCards = parseBulkLines(rawText);

  const handleConfirm = () => {
    if (previewCards.length === 0) return;
    onImport(previewCards);
    setRawText('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-import-title"
        className="w-full max-w-2xl rounded-xl border border-border bg-background p-6 shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="bulk-import-title"
              className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground"
            >
              Nhập nhanh từ vựng (Paste / CSV)
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Mỗi dòng 1 thẻ, ngăn cách bằng dấu <code>-</code>, dấu phẩy{' '}
              <code>,</code> hoặc <code>Tab</code> (tùy chọn thêm cột 3 là IPA,
              cột 4 là Ví dụ).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-gallery hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <textarea
          rows={8}
          value={rawText}
          onChange={(event) => setRawText(event.target.value)}
          placeholder={`ambitious - Tham vọng, có hoài bão - /æmˈbɪʃ.əs/\nreimburse - Hoàn trả, bồi hoàn - /ˌriː.ɪmˈbɜːs/\ncollaborate - Hợp tác, cộng tác`}
          className="mt-4 w-full rounded-lg border border-input bg-canvas p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/15 focus:outline-none"
        />

        <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <span className="text-xs text-foreground-soft tabular-nums">
            Đã nhận diện:{' '}
            <strong className="text-foreground">{previewCards.length}</strong>{' '}
            thẻ hợp lệ
          </span>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-border bg-background px-4 py-2 text-[13px] font-medium text-foreground hover:bg-gallery"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={previewCards.length === 0}
              onClick={handleConfirm}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-5 py-2 text-[13px] font-medium text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
            >
              <Upload className="size-3.5" />
              Thêm {previewCards.length} thẻ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
