import { useState } from 'react';
import type { ReviewRating } from '../studyApi';

interface SrsRatingBarProps {
  nextIntervals: Record<ReviewRating, number>;
  disabled?: boolean;
  onRate: (rating: ReviewRating) => void;
}

interface RatingOption {
  rating: ReviewRating;
  label: string;
  buttonClass: string;
  labelClass: string;
  describe: (intervalText: string) => string;
}

export function formatSrsInterval(days: number): string {
  if (days <= 1) {
    return '1 ngày';
  }
  if (days >= 30) {
    const months = Math.round(days / 30);
    return `${months} tháng`;
  }
  return `${days} ngày`;
}

const RATING_OPTIONS: ReadonlyArray<RatingOption> = [
  {
    rating: 'AGAIN',
    label: 'Quên',
    buttonClass:
      'border-[#ffdad6] bg-background hover:-translate-y-0.5 hover:border-destructive/60 hover:bg-destructive/5',
    labelClass: 'text-destructive',
    describe: () => 'Reset chuỗi nhớ về 0 · Hẹn ôn lại sớm sau 1 ngày',
  },
  {
    rating: 'HARD',
    label: 'Khó',
    buttonClass:
      'border-brand/35 bg-background hover:-translate-y-0.5 hover:border-brand/70 hover:bg-brand-soft/70',
    labelClass: 'text-brand',
    describe: (interval) =>
      `Nhớ còn chậm · Giãn nhẹ lịch ôn, gặp lại sau ${interval}`,
  },
  {
    rating: 'GOOD',
    label: 'Tốt',
    buttonClass:
      'border-border-strong bg-background hover:-translate-y-0.5 hover:border-foreground hover:bg-gallery',
    labelClass: 'text-foreground',
    describe: (interval) => `Nhớ ổn định · Đẩy lịch ôn chuẩn sau ${interval}`,
  },
  {
    rating: 'EASY',
    label: 'Dễ',
    buttonClass:
      'border-ok/35 bg-background hover:-translate-y-0.5 hover:border-ok/70 hover:bg-ok/5',
    labelClass: 'text-ok',
    describe: (interval) => `Nhớ ngay lập tức · Đẩy lịch ôn xa sau ${interval}`,
  },
];

function formatButtonSublabel(days: number, rating: ReviewRating): string {
  if (rating === 'AGAIN' && days <= 1) {
    return 'Ôn lại sớm';
  }
  return `Sau ${formatSrsInterval(days)}`;
}

export function SrsRatingBar({
  nextIntervals,
  disabled = false,
  onRate,
}: SrsRatingBarProps) {
  const [hoveredRating, setHoveredRating] = useState<ReviewRating | null>(null);

  const activeOption = hoveredRating
    ? RATING_OPTIONS.find((item) => item.rating === hoveredRating)
    : null;

  return (
    <div className="w-full space-y-2.5">
      <p className="text-center text-xs text-muted-foreground">
        <strong className="font-medium text-foreground">
          Bạn nhớ từ này ở mức nào?
        </strong>{' '}
        Chọn 1 mức để sang thẻ tiếp theo
      </p>

      <div
        role="group"
        aria-label="Đánh giá mức độ ghi nhớ"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {RATING_OPTIONS.map((option) => (
          <button
            key={option.rating}
            type="button"
            disabled={disabled}
            onMouseEnter={() => setHoveredRating(option.rating)}
            onMouseLeave={() => setHoveredRating(null)}
            onFocus={() => setHoveredRating(option.rating)}
            onBlur={() => setHoveredRating(null)}
            onClick={() => onRate(option.rating)}
            className={`group flex min-h-[64px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full border px-4 py-2.5 text-center shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 ${option.buttonClass}`}
          >
            <span
              className={`text-[13px] font-medium tracking-[-0.01em] ${option.labelClass}`}
            >
              {option.label}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatButtonSublabel(
                nextIntervals[option.rating],
                option.rating,
              )}
            </span>
          </button>
        ))}
      </div>

      {/* Dòng giải thích động khi rê chuột / focus vào từng nút (ẩn trên mobile vì không có hover/phím cứng) */}
      <p className="hidden min-h-[18px] text-center text-xs text-faint sm:block">
        {activeOption ? (
          <>
            <strong className={`font-medium ${activeOption.labelClass}`}>
              {activeOption.label}:
            </strong>{' '}
            <span className="text-foreground-soft">
              {activeOption.describe(
                formatSrsInterval(nextIntervals[activeOption.rating]),
              )}
            </span>
          </>
        ) : (
          'Rê chuột vào từng mức để xem lịch ôn · Hoặc nhấn phím 1 – 4'
        )}
      </p>
    </div>
  );
}
