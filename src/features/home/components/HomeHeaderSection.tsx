import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

interface HomeHeaderSectionProps {
  displayName: string;
  dueCount: number;
  masteredCount: number;
  accuracyPercent: number;
  dailyMinutesGoal: number;
}

export function HomeHeaderSection({
  displayName,
  dueCount,
  masteredCount,
  accuracyPercent,
  dailyMinutesGoal,
}: HomeHeaderSectionProps) {
  return (
    <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="font-heading text-[26px] leading-[1.18] font-semibold tracking-[-0.03em] text-foreground sm:text-[32px]">
          {dueCount > 0 ? (
            <>
              Chào {displayName}, hôm nay có{' '}
              <span className="tabular-nums">{dueCount}</span> thẻ cần ôn
            </>
          ) : (
            <>Chào {displayName}, sẵn sàng học hôm nay</>
          )}
        </h1>
        <p className="mt-1 text-[13px] font-medium tracking-[-0.01em] text-foreground-soft tabular-nums">
          {masteredCount} từ đã thuộc · {accuracyPercent}% chính xác trong tuần
          này · Mục tiêu {dailyMinutesGoal} phút/ngày
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link to="/sets/new" className={buttonVariants({ variant: 'outline' })}>
          <Plus className="size-3.5" strokeWidth={1.8} />
          Tạo bộ thẻ
        </Link>
        <Link to="/review" className={buttonVariants({ variant: 'brand' })}>
          Ôn tập ngay
          <ArrowRight className="size-3.5" strokeWidth={1.7} />
        </Link>
      </div>
    </section>
  );
}
