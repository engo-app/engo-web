import { useEffect, useState } from 'react';
import type { GrammarTimelineConfig } from '../data/mockGrammarLessons';

interface GrammarTimelineProps {
  timeline: GrammarTimelineConfig;
  lessonTitle: string;
}

const SVG_WIDTH = 680;
const SVG_HEIGHT = 118;
const AXIS_Y = 56;
const AXIS_START_X = 28;
const AXIS_END_X = 652;

function toSvgX(percent: number): number {
  const clamped = Math.max(0, Math.min(100, percent));
  return AXIS_START_X + ((AXIS_END_X - AXIS_START_X) * clamped) / 100;
}

export function GrammarTimeline({
  timeline,
  lessonTitle,
}: GrammarTimelineProps) {
  const defaultPointId =
    timeline.points.find((p) => p.emphasized)?.id ??
    timeline.points[0]?.id ??
    '';

  const [activePointId, setActivePointId] = useState<string>(defaultPointId);

  useEffect(() => {
    setActivePointId(defaultPointId);
  }, [defaultPointId]);

  const activePoint =
    timeline.points.find((p) => p.id === activePointId) ??
    timeline.points[0] ??
    null;

  return (
    <div className="rounded-xl border border-border bg-background p-5 sm:p-6">
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          role="img"
          aria-label={`Sơ đồ dòng thời gian ${lessonTitle}`}
          className="h-auto w-full min-w-[480px] select-none"
        >
          {/* Nhãn Quá khứ / Tương lai */}
          <text
            x={AXIS_START_X}
            y={26}
            fontSize="12"
            fill="var(--muted-foreground)"
            className="font-sans"
          >
            Quá khứ
          </text>
          <text
            x={AXIS_END_X}
            y={26}
            textAnchor="end"
            fontSize="12"
            fill="var(--muted-foreground)"
            className="font-sans"
          >
            Tương lai
          </text>

          {/* Trục ngang chính + mũi tên */}
          <line
            x1={AXIS_START_X}
            y1={AXIS_Y}
            x2={AXIS_END_X - 4}
            y2={AXIS_Y}
            stroke="var(--border-strong)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <polyline
            points={`${AXIS_END_X - 10},${AXIS_Y - 5} ${AXIS_END_X - 2},${AXIS_Y} ${AXIS_END_X - 10},${AXIS_Y + 5}`}
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Đoạn nối cam giữa 2 mốc (nếu có) */}
          {timeline.spanRange && (
            <line
              x1={toSvgX(timeline.spanRange.fromPercent)}
              y1={AXIS_Y}
              x2={toSvgX(timeline.spanRange.toPercent)}
              y2={AXIS_Y}
              stroke="var(--brand)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}

          {/* Các mốc thời gian tương tác */}
          {timeline.points.map((point) => {
            const cx = toSvgX(point.positionPercent);
            const isActive = point.id === activePoint?.id;
            const isFilled = Boolean(point.emphasized);

            return (
              <g
                key={point.id}
                role="button"
                tabIndex={0}
                aria-label={point.label}
                aria-pressed={isActive}
                onMouseEnter={() => setActivePointId(point.id)}
                onFocus={() => setActivePointId(point.id)}
                onClick={() => setActivePointId(point.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setActivePointId(point.id);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                {/* Vùng bấm rộng hơn cho dễ tương tác */}
                <circle cx={cx} cy={AXIS_Y} r={18} fill="transparent" />

                {/* Vòng halo nhẹ khi đang chọn */}
                {isActive && (
                  <circle
                    cx={cx}
                    cy={AXIS_Y}
                    r={12}
                    fill="var(--brand)"
                    fillOpacity={0.14}
                  />
                )}

                {/* Chấm mốc chính */}
                <circle
                  cx={cx}
                  cy={AXIS_Y}
                  r={7}
                  fill={isFilled ? 'var(--brand)' : 'var(--background)'}
                  stroke="var(--brand)"
                  strokeWidth="2.5"
                />

                {/* Nhãn mô tả dưới mốc */}
                <text
                  x={cx}
                  y={AXIS_Y + 30}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight={isActive || isFilled ? 600 : 400}
                  fill={
                    isActive || isFilled
                      ? 'var(--foreground)'
                      : 'var(--foreground-soft)'
                  }
                  className="font-sans"
                >
                  {point.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Hộp ví dụ tương tác theo mốc đang chọn/hover */}
      {activePoint && (
        <div className="mt-4 rounded-lg border border-border bg-canvas px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              {activePoint.label}
            </span>
            <span className="text-[11px] text-muted-foreground">
              Di chuột hoặc bấm vào các mốc để xem ví dụ
            </span>
          </div>
          <p className="mt-1.5 text-sm font-medium text-foreground">
            {activePoint.exampleEn}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {activePoint.exampleVi} — {activePoint.explanation}
          </p>
        </div>
      )}
    </div>
  );
}
