import { useEffect, useState } from 'react';
import { Brain, Clock, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SrsInfoDialogProps {
  open: boolean;
  dontShowAgain: boolean;
  onToggleDontShowAgain: (checked: boolean) => void;
  onClose: () => void;
}

type MobileGuideTab = 'chart' | 'rules';

interface CurveMilestone {
  id: string;
  shortLabel: string;
  x: number;
  hitX: number;
  hitWidth: number;
  srsY: number;
  noReviewY: number;
  isMastered?: boolean;
  srsStat: string;
  noReviewStat: string;
  title: string;
  detail: string;
}

const CURVE_MILESTONES: ReadonlyArray<CurveMilestone> = [
  {
    id: 'day0',
    shortLabel: 'Mới',
    x: 60,
    hitX: 44,
    hitWidth: 58,
    srsY: 22,
    noReviewY: 22,
    srsStat: '100%',
    noReviewStat: '100%',
    title: 'Ngày 0 — Vừa tiếp nhận từ mới',
    detail:
      'Bạn vừa nhớ được từ ở mức 100%. Nếu không ôn lại, trí nhớ sẽ tụt rất nhanh chỉ sau 24 giờ đầu tiên.',
  },
  {
    id: 'day1',
    shortLabel: 'Ngày 1',
    x: 145,
    hitX: 102,
    hitWidth: 98,
    srsY: 22,
    noReviewY: 94,
    srsStat: '70% → 100%',
    noReviewStat: 'Còn ~45%',
    title: 'Ngày 1 — Chặn đà quên đầu tiên',
    detail:
      'Không ôn sẽ quên hơn một nửa. SM-2 nhắc đúng sau 1 ngày: chỉ mất vài giây nhớ lại để kéo trí nhớ bật về 100%.',
  },
  {
    id: 'day6',
    shortLabel: 'Ngày 6',
    x: 255,
    hitX: 200,
    hitWidth: 116,
    srsY: 22,
    noReviewY: 128,
    srsStat: '74% → 100%',
    noReviewStat: 'Còn ~18%',
    title: 'Ngày 6 — Tự động giãn gấp 6 lần',
    detail:
      'Não bắt đầu nhớ bền hơn. SM-2 cho từ tạm ẩn 5 ngày rồi mới gọi lại đúng lúc sắp quên — không cần ôn mỗi ngày.',
  },
  {
    id: 'day15',
    shortLabel: 'Ngày 15',
    x: 378,
    hitX: 316,
    hitWidth: 120,
    srsY: 22,
    noReviewY: 142,
    srsStat: '80% → 100%',
    noReviewStat: 'Còn ~7%',
    title: 'Ngày 15 — Chuyển sang trí nhớ dài hạn',
    detail:
      'Sau 3 lần nhớ liên tiếp, đường cong phẳng hẳn. SM-2 nhân hệ số dễ (EF) để đẩy lịch ôn ra xa nhiều tuần.',
  },
  {
    id: 'day30',
    shortLabel: '30+ ngày',
    x: 496,
    hitX: 436,
    hitWidth: 80,
    srsY: 38,
    noReviewY: 147,
    isMastered: true,
    srsStat: '~87% (Đã thuộc)',
    noReviewStat: 'Quên sạch (~4%)',
    title: 'Ngày 30+ — Đạt trạng thái Đã thuộc',
    detail:
      'Từ đã ăn sâu vào trí nhớ dài hạn (≥ 21 ngày), tự ẩn khỏi hàng chờ để bạn tập trung học từ mới.',
  },
];

const SM2_BENEFITS = [
  {
    icon: Brain,
    title: 'Chống quên khoa học',
    desc: 'Can thiệp đúng ngưỡng ~70% trước khi não xóa ký ức.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Cá nhân hóa từng từ',
    desc: 'Từ dễ tự đẩy xa nhiều tuần, từ khó tự lặp dày hơn.',
  },
  {
    icon: Clock,
    title: 'Tiết kiệm thời gian',
    desc: 'Chỉ ôn 5–10 phút/ngày thay vì học lại cả trăm từ cũ.',
  },
] as const;

const RATING_GRID = [
  {
    label: 'Quên',
    effect: 'Reset về 1 ngày',
    badgeClass: 'border-[#ffdad6] bg-background text-destructive',
  },
  {
    label: 'Khó',
    effect: 'Giãn nhẹ ×1.2',
    badgeClass: 'border-brand/35 bg-background text-brand',
  },
  {
    label: 'Tốt',
    effect: 'Giãn chuẩn ×2.5',
    badgeClass: 'border-border-strong bg-background text-foreground',
  },
  {
    label: 'Dễ',
    effect: 'Đẩy xa ×3.2',
    badgeClass: 'border-ok/35 bg-background text-ok',
  },
] as const;

function InteractiveForgettingCurve() {
  const [activeIndex, setActiveIndex] = useState(2);
  const active = CURVE_MILESTONES[activeIndex];

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-border bg-canvas p-3 sm:p-4">
      <div>
        {/* Header biểu đồ + chú thích */}
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
          <span className="font-semibold text-foreground">
            Đường cong lãng quên vs SM-2
          </span>
          <div className="flex items-center gap-3 text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-3.5 rounded-full bg-brand" />
              Ôn SM-2
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-3.5 border-t-[1.5px] border-dashed border-muted-foreground" />
              Không ôn
            </span>
          </div>
        </div>

        {/* Biểu đồ SVG tương tác */}
        <svg
          viewBox="0 0 540 176"
          role="img"
          aria-label="Biểu đồ tương tác so sánh đường cong lãng quên khi không ôn và khi ôn bằng thuật toán SM-2"
          className="h-auto w-full select-none"
        >
          <defs>
            <linearGradient id="srsCurveFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Đường lưới ngang */}
          <line
            x1="48"
            y1="22"
            x2="514"
            y2="22"
            stroke="#e5e5e5"
            strokeWidth="1"
          />
          <text x="40" y="26" textAnchor="end" fontSize="10" fill="#737373">
            100%
          </text>

          {/* Ngưỡng sắp quên ~70% */}
          <line
            x1="48"
            y1="62"
            x2="514"
            y2="62"
            stroke="#fdba74"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text x="40" y="66" textAnchor="end" fontSize="10" fill="#ea580c">
            70%
          </text>

          {/* Trục đáy 0% */}
          <line
            x1="48"
            y1="151"
            x2="514"
            y2="151"
            stroke="#d4d4d4"
            strokeWidth="1"
          />
          <text x="40" y="154" textAnchor="end" fontSize="10" fill="#a3a3a3">
            0%
          </text>

          {/* Dải nền highlight cột đang chọn */}
          <rect
            x={active.x - 24}
            y={10}
            width={48}
            height={141}
            rx={8}
            fill={active.isMastered ? '#15803d' : '#f97316'}
            fillOpacity={0.07}
          />
          <line
            x1={active.x}
            y1={14}
            x2={active.x}
            y2={151}
            stroke={active.isMastered ? '#15803d' : '#f97316'}
            strokeOpacity={0.45}
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />

          {/* Đường nét đứt: Không ôn tập (Ebbinghaus) */}
          <path
            d="M 60 22 C 92 66, 118 86, 145 94 C 185 107, 215 121, 255 128 C 300 135, 335 140, 378 142 C 420 145, 460 146, 496 147"
            fill="none"
            stroke="#a3a3a3"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />

          {/* Vùng tô mờ dưới đường SM-2 */}
          <path
            d="M 60 22 Q 100 48, 145 62 L 145 22 Q 198 44, 255 56 L 255 22 Q 315 39, 378 49 L 378 22 Q 438 32, 496 38 L 496 151 L 60 151 Z"
            fill="url(#srsCurveFill)"
          />

          {/* Đường cam liền mạch: Ôn tập SRS SM-2 */}
          <path
            d="M 60 22 Q 100 48, 145 62 L 145 22 Q 198 44, 255 56 L 255 22 Q 315 39, 378 49 L 378 22 Q 438 32, 496 38"
            fill="none"
            stroke="#f97316"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Các điểm mốc + vùng tương tác rộng */}
          {CURVE_MILESTONES.map((milestone, index) => {
            const isSelected = index === activeIndex;
            const accentColor = milestone.isMastered ? '#15803d' : '#f97316';

            return (
              <g
                key={milestone.id}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
              >
                <rect
                  x={milestone.hitX}
                  y={8}
                  width={milestone.hitWidth}
                  height={166}
                  fill="transparent"
                />

                {index > 0 && (
                  <circle
                    cx={milestone.x}
                    cy={milestone.noReviewY}
                    r={isSelected ? 4.5 : 2.8}
                    fill={isSelected ? '#737373' : '#a3a3a3'}
                    stroke="#ffffff"
                    strokeWidth={isSelected ? 1.5 : 0}
                  />
                )}

                {isSelected && (
                  <circle
                    cx={milestone.x}
                    cy={milestone.srsY}
                    r={9}
                    fill={accentColor}
                    fillOpacity={0.18}
                  />
                )}

                <circle
                  cx={milestone.x}
                  cy={milestone.srsY}
                  r={isSelected ? 5 : 3.8}
                  fill={index === 0 ? '#0a0a0a' : accentColor}
                  stroke="#ffffff"
                  strokeWidth="1.6"
                />

                <text
                  x={milestone.x}
                  y={168}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={isSelected ? '600' : '400'}
                  fill={
                    isSelected
                      ? milestone.isMastered
                        ? '#15803d'
                        : '#0a0a0a'
                      : '#737373'
                  }
                >
                  {milestone.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Thanh chọn mốc 1 hàng gọn trên cả mobile & desktop */}
        <div className="mt-1.5 flex items-center justify-between gap-1.5">
          <div className="grid w-full grid-cols-5 gap-1 sm:flex sm:w-auto sm:flex-wrap sm:gap-1.5">
            {CURVE_MILESTONES.map((milestone, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={milestone.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  className={cn(
                    'cursor-pointer truncate rounded-full border px-1.5 py-0.5 text-center text-[10.5px] font-medium transition-colors sm:px-2.5 sm:text-[11px]',
                    isSelected
                      ? milestone.isMastered
                        ? 'border-ok/40 bg-ok/10 text-ok'
                        : 'border-brand/40 bg-brand-soft text-brand'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground',
                  )}
                >
                  {milestone.shortLabel}
                </button>
              );
            })}
          </div>
          <span className="hidden shrink-0 text-[10.5px] text-faint sm:inline">
            Rê chuột qua từng mốc
          </span>
        </div>
      </div>

      {/* Thẻ giải thích động theo mốc đang chọn */}
      <div className="mt-2.5 rounded-xl border border-border bg-background p-2.5 sm:mt-3 sm:p-3">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <p className="text-xs font-semibold text-foreground">
            {active.title}
          </p>
          <div className="flex items-center gap-1.5 text-[10.5px] tabular-nums sm:text-[11px]">
            <span
              className={cn(
                'rounded-full px-2 py-0.5 font-medium',
                active.isMastered
                  ? 'bg-ok/10 text-ok'
                  : 'bg-brand-soft text-brand',
              )}
            >
              SM-2: {active.srsStat}
            </span>
            <span className="rounded-full bg-gallery px-2 py-0.5 text-muted-foreground">
              Không ôn: {active.noReviewStat}
            </span>
          </div>
        </div>
        <p className="mt-1 text-[11.5px] leading-relaxed text-foreground-soft sm:text-xs">
          {active.detail}
        </p>
      </div>
    </div>
  );
}

export function SrsInfoDialog({
  open,
  dontShowAgain,
  onToggleDontShowAgain,
  onClose,
}: SrsInfoDialogProps) {
  const [mobileTab, setMobileTab] = useState<MobileGuideTab>('chart');

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3 py-3 backdrop-blur-[1px] sm:px-4 sm:py-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="srs-info-title"
        className="w-full max-w-4xl rounded-2xl border border-border bg-background p-4 shadow-lg sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
              <Sparkles className="size-4" strokeWidth={1.8} />
            </span>
            <div>
              <h2
                id="srs-info-title"
                className="font-heading text-base font-semibold tracking-[-0.02em] text-foreground sm:text-lg"
              >
                Ôn tập SRS (SM-2) hoạt động thế nào?
              </h2>
              <p className="hidden text-xs text-muted-foreground sm:block">
                Nhắc ôn đúng lúc sắp quên để chuyển từ vựng vào trí nhớ dài hạn
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-gallery hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Mobile 2-tab pill switcher (ẩn trên Desktop lg: để hiển thị song song 2 cột không cần scroll) */}
        <div
          role="tablist"
          aria-label="Chuyển mục hướng dẫn SRS"
          className="mt-3 grid grid-cols-2 rounded-full bg-track-pill p-1 lg:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'chart'}
            onClick={() => setMobileTab('chart')}
            className={cn(
              'cursor-pointer rounded-full py-1.5 text-xs font-medium transition-colors',
              mobileTab === 'chart'
                ? 'bg-primary text-primary-foreground'
                : 'text-foreground-soft hover:text-foreground',
            )}
          >
            Biểu đồ SM-2
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'rules'}
            onClick={() => setMobileTab('rules')}
            className={cn(
              'cursor-pointer rounded-full py-1.5 text-xs font-medium transition-colors',
              mobileTab === 'rules'
                ? 'bg-primary text-primary-foreground'
                : 'text-foreground-soft hover:text-foreground',
            )}
          >
            Tác dụng &amp; Cách chấm
          </button>
        </div>

        {/* Nội dung chính: Mobile chia 2 tab gọn không scroll | Desktop hiển thị song song 2 cột */}
        <div className="mt-3 grid grid-cols-1 gap-4 sm:mt-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          {/* Cột trái / Tab 1: Biểu đồ đường cong tương tác */}
          <div className={cn(mobileTab !== 'chart' && 'hidden lg:block')}>
            <InteractiveForgettingCurve />
          </div>

          {/* Cột phải / Tab 2: Tác dụng + 4 mức đánh giá + Lộ trình */}
          <div
            className={cn(
              'flex flex-col justify-between gap-3 sm:gap-3.5',
              mobileTab !== 'rules' && 'hidden lg:flex',
            )}
          >
            {/* 3 tác dụng cốt lõi */}
            <div className="space-y-2 rounded-xl border border-border bg-canvas/70 p-3 sm:p-3.5">
              <p className="text-xs font-semibold text-foreground">
                Ý nghĩa &amp; tác dụng của SM-2
              </p>
              <div className="space-y-1.5 sm:space-y-2">
                {SM2_BENEFITS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                        <Icon className="size-3.5" strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-foreground">
                          {item.title}
                        </p>
                        <p className="text-[11px] leading-snug text-muted-foreground">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4 nút đánh giá */}
            <div>
              <p className="mb-1.5 text-xs font-semibold text-foreground">
                Chấm mức nhớ — SM-2 tự hẹn ngày gặp lại
              </p>
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                {RATING_GRID.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-1.5 rounded-xl border border-border bg-background px-2.5 py-1.5 sm:py-2"
                  >
                    <span
                      className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${item.badgeClass}`}
                    >
                      {item.label}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {item.effect}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Lộ trình 4 trạng thái */}
            <div className="rounded-xl border border-border bg-canvas/50 px-3 py-2 sm:py-2.5">
              <div className="flex flex-wrap items-center gap-1 text-[11px] font-medium">
                <span className="rounded-full border border-border bg-background px-2 py-0.5 text-muted-foreground">
                  Mới
                </span>
                <span className="text-faint">→</span>
                <span className="rounded-full border border-brand/30 bg-brand-soft px-2 py-0.5 text-brand">
                  Đang học
                </span>
                <span className="text-faint">→</span>
                <span className="rounded-full border border-border-strong bg-gallery px-2 py-0.5 text-foreground">
                  Cần ôn
                </span>
                <span className="text-faint">→</span>
                <span className="rounded-full border border-ok/30 bg-ok/5 px-2 py-0.5 text-ok">
                  Đã thuộc
                </span>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Đạt <strong>Đã thuộc</strong> khi nhớ ≥ 3 lần liên tiếp &amp;
                giãn ≥ 21 ngày.
              </p>
            </div>
          </div>
        </div>

        {/* Footer luôn nhìn thấy không cần scroll */}
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-border pt-3 sm:mt-4 sm:pt-3.5">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[11.5px] text-muted-foreground select-none hover:text-foreground sm:text-xs">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(event) => onToggleDontShowAgain(event.target.checked)}
              className="size-3.5 cursor-pointer rounded accent-brand"
            />
            Không hiện lại
          </label>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:px-5 sm:text-[13px]"
          >
            Bắt đầu ôn tập
          </button>
        </div>
      </div>
    </div>
  );
}
