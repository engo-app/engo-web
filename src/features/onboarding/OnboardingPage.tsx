import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  FileText,
  GraduationCap,
  Loader2,
  MessageSquare,
} from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/common/BrandLogo';
import { selectCurrentUser } from '@/features/auth/authSlice';
import {
  type CefrLevel,
  useGetMeQuery,
  useUpdateMeMutation,
} from '@/features/user/meApi';
import { cn } from '@/lib/utils';
import { useAppSelector } from '@/store/hooks';
import { getApiErrorMessage } from '@/types/api';
import {
  CEFR_OPTIONS,
  DAILY_MINUTES_OPTIONS,
  GOAL_OPTIONS,
  type GoalOption,
} from './onboardingOptions';

type OnboardingStep = 1 | 2 | 3;

function GoalIcon({ icon }: { icon: GoalOption['icon'] }) {
  switch (icon) {
    case 'chat':
      return (
        <MessageSquare className="size-4 text-foreground" strokeWidth={1.7} />
      );
    case 'work':
      return <Briefcase className="size-4 text-foreground" strokeWidth={1.7} />;
    case 'toeic':
      return <FileText className="size-4 text-foreground" strokeWidth={1.7} />;
    case 'ielts':
      return (
        <GraduationCap className="size-4 text-foreground" strokeWidth={1.7} />
      );
  }
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const authUser = useAppSelector(selectCurrentUser);
  const { data: meUser } = useGetMeQuery();
  const [updateMe, { isLoading: isSaving }] = useUpdateMeMutation();

  const [step, setStep] = useState<OnboardingStep>(1);
  const [cefrLevel, setCefrLevel] = useState<CefrLevel>('B1');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([
    'Giao tiếp hằng ngày',
    'Tiếng Anh công sở',
  ]);
  const [dailyMinutesGoal, setDailyMinutesGoal] = useState<number>(15);

  // Nếu user đã hoàn thành onboarding từ trước -> không hiện lại /onboarding
  const hasCompletedOnboarding = Boolean(
    meUser?.profile?.onboardingCompletedAt ?? authUser?.onboardingCompleted,
  );
  if (hasCompletedOnboarding) {
    return <Navigate to="/home" replace />;
  }

  const toggleGoal = (goalId: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goalId)
        ? prev.filter((item) => item !== goalId)
        : [...prev, goalId],
    );
  };

  const handleComplete = async (isSkipped = false) => {
    try {
      await updateMe(
        isSkipped
          ? { onboardingCompleted: true }
          : {
              cefrLevel,
              learningGoals: selectedGoals.join(', '),
              dailyMinutesGoal,
              onboardingCompleted: true,
            },
      ).unwrap();

      toast.success(
        isSkipped
          ? 'Đã bỏ qua thiết lập — bạn có thể cập nhật trong Cài đặt bất cứ lúc nào.'
          : 'Đã lưu lộ trình học tập của bạn!',
      );
      navigate('/home', { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể lưu thiết lập học tập'));
    }
  };

  const handleNext = () => {
    if (step === 1) {
      setStep(2);
      return;
    }
    if (step === 2) {
      if (selectedGoals.length === 0) {
        toast.error('Vui lòng chọn ít nhất 1 mục tiêu học tập');
        return;
      }
      setStep(3);
      return;
    }
    void handleComplete(false);
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  const selectedCefrOption = CEFR_OPTIONS.find((c) => c.value === cefrLevel);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Topbar 56px khớp Figma Frame 16 */}
      <header className="flex h-14 items-center justify-between border-b border-border bg-background px-4 sm:px-10">
        <BrandLogo to="/onboarding" className="text-[22px]" />

        <div className="flex items-center gap-3">
          <div
            className="flex w-28 items-center gap-1.5 sm:w-[176px]"
            aria-label={`Tiến độ bước ${step} trên 3`}
          >
            {([1, 2, 3] as const).map((index) => (
              <span
                key={index}
                className={cn(
                  'h-1 flex-1 rounded-full transition-colors duration-200',
                  index <= step ? 'bg-brand' : 'bg-border',
                )}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground tabular-nums">
            Bước {step} / 3
          </span>
        </div>

        <button
          type="button"
          disabled={isSaving}
          onClick={() => void handleComplete(true)}
          className="cursor-pointer text-[13px] font-medium tracking-[-0.01em] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
        >
          Bỏ qua
        </button>
      </header>

      {/* Main Centered Card */}
      <main className="flex flex-1 items-start justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="w-full max-w-[740px] rounded-xl border border-border bg-background p-6 sm:p-10">
          {step === 1 && (
            <>
              <div>
                <h1 className="font-heading text-[26px] leading-[1.18] font-semibold tracking-[-0.03em] text-foreground sm:text-[32px]">
                  Trình độ tiếng Anh hiện tại của bạn?
                </h1>
                <p className="mt-2 text-sm text-foreground-soft">
                  Chọn mức gần nhất để Engo đề xuất bộ từ vựng và chủ điểm ngữ
                  pháp vừa sức.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {CEFR_OPTIONS.map((option) => {
                  const isSelected = cefrLevel === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setCefrLevel(option.value)}
                      className={cn(
                        'relative flex cursor-pointer flex-col items-start rounded-lg p-5 text-left transition-all',
                        isSelected
                          ? 'border-2 border-foreground bg-canvas'
                          : 'border border-border bg-background hover:border-border-strong',
                      )}
                    >
                      <span className="inline-flex h-8 min-w-10 items-center justify-center rounded-md border border-border bg-background px-2 font-heading text-xs font-bold text-foreground">
                        {option.value}
                      </span>
                      <p className="mt-3.5 text-[13px] font-semibold tracking-[-0.01em] text-foreground">
                        {option.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-foreground-soft">
                        {option.description}
                      </p>

                      {isSelected && (
                        <span className="absolute top-4 right-4 flex size-5 items-center justify-center rounded-full bg-foreground text-background">
                          <Check className="size-3" strokeWidth={2.5} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h1 className="font-heading text-[26px] leading-[1.18] font-semibold tracking-[-0.03em] text-foreground sm:text-[32px]">
                  Mục tiêu học tiếng Anh của bạn là gì?
                </h1>
                <p className="mt-2 text-sm text-foreground-soft">
                  Engo sẽ gợi ý bộ từ vựng, chủ điểm ngữ pháp và lộ trình ôn tập
                  phù hợp.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {GOAL_OPTIONS.map((goal) => {
                  const isSelected = selectedGoals.includes(goal.id);
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => toggleGoal(goal.id)}
                      className={cn(
                        'relative flex cursor-pointer flex-col items-start justify-center rounded-lg p-5 text-left transition-all',
                        isSelected
                          ? 'border-2 border-foreground bg-canvas'
                          : 'border border-border bg-background hover:border-border-strong',
                      )}
                    >
                      <div
                        className={cn(
                          'flex size-9 items-center justify-center rounded-lg border border-border',
                          isSelected ? 'bg-background' : 'bg-canvas',
                        )}
                      >
                        <GoalIcon icon={goal.icon} />
                      </div>
                      <p className="mt-4 text-[13px] font-semibold tracking-[-0.01em] text-foreground">
                        {goal.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-foreground-soft">
                        {goal.description}
                      </p>

                      {isSelected && (
                        <span className="absolute top-4 right-4 flex size-5 items-center justify-center rounded-full bg-foreground text-background">
                          <Check className="size-3" strokeWidth={2.5} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 border-t border-border pt-7">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-[13px] font-semibold tracking-[-0.01em] text-foreground">
                    Thời gian học mỗi ngày
                  </span>

                  <div className="inline-flex w-fit items-center rounded-full bg-track-pill p-1">
                    {DAILY_MINUTES_OPTIONS.map((minutes) => {
                      const isActive = dailyMinutesGoal === minutes;
                      return (
                        <button
                          key={minutes}
                          type="button"
                          onClick={() => setDailyMinutesGoal(minutes)}
                          className={cn(
                            'cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-colors',
                            isActive
                              ? 'bg-primary text-primary-foreground'
                              : 'text-foreground-soft hover:text-foreground',
                          )}
                        >
                          {minutes} phút
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h1 className="font-heading text-[26px] leading-[1.18] font-semibold tracking-[-0.03em] text-foreground sm:text-[32px]">
                  Lộ trình của bạn đã sẵn sàng!
                </h1>
                <p className="mt-2 text-sm text-foreground-soft">
                  Kiểm tra nhanh lựa chọn bên dưới — bạn luôn có thể thay đổi
                  lại trong trang Cài đặt.
                </p>
              </div>

              <div className="mt-8 space-y-4 rounded-xl border border-border bg-canvas p-6">
                <div className="flex flex-col justify-between gap-1 border-b border-border pb-4 sm:flex-row sm:items-center">
                  <span className="text-xs font-medium text-muted-foreground">
                    Trình độ hiện tại
                  </span>
                  <span className="text-sm font-semibold text-foreground">
                    {selectedCefrOption?.label ?? cefrLevel}
                  </span>
                </div>

                <div className="flex flex-col justify-between gap-2 border-b border-border pb-4 sm:flex-row sm:items-center">
                  <span className="text-xs font-medium text-muted-foreground">
                    Mục tiêu học tập
                  </span>
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    {selectedGoals.map((goal) => (
                      <span
                        key={goal}
                        className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
                      >
                        {goal}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                  <span className="text-xs font-medium text-muted-foreground">
                    Cam kết mỗi ngày
                  </span>
                  <span className="text-sm font-semibold text-foreground tabular-nums">
                    {dailyMinutesGoal} phút / ngày
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Footer Navigation */}
          <div className="mt-10 flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleBack}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-[13px] font-medium tracking-[-0.01em] text-foreground transition-colors hover:bg-gallery disabled:opacity-50"
              >
                <ArrowLeft className="size-3.5" strokeWidth={1.8} />
                Quay lại
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              disabled={isSaving}
              onClick={handleNext}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-[13px] font-medium tracking-[-0.01em] text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Đang lưu...
                </>
              ) : step === 3 ? (
                <>
                  Bắt đầu học
                  <ArrowRight className="size-3.5" strokeWidth={1.8} />
                </>
              ) : (
                <>
                  Tiếp tục
                  <ArrowRight className="size-3.5" strokeWidth={1.8} />
                </>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
