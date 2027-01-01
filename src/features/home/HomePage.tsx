import { useGetStudySummaryQuery } from '@/features/study/studyApi';
import { useGetMeQuery } from '@/features/user/meApi';
import {
  ContinueLearningCard,
  type ContinueLearningItem,
} from './components/ContinueLearningCard';
import { HomeHeaderSection } from './components/HomeHeaderSection';
import {
  HomeSidebarWidgets,
  type RecentNoteItem,
  type WeeklyDayStatus,
} from './components/HomeSidebarWidgets';

const DAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

function buildFallbackWeeklyDays(): WeeklyDayStatus[] {
  // JS getDay(): 0 = CN, 1 = T2 ... 6 = T7 → đổi về 0 = T2 ... 6 = CN
  const jsDay = new Date().getDay();
  const todayIndex = jsDay === 0 ? 6 : jsDay - 1;

  return DAY_LABELS.map((label, index) => ({
    label,
    state: index === todayIndex ? 'today' : 'upcoming',
  }));
}

export function HomePage() {
  const { data: user } = useGetMeQuery();
  const { data: summary } = useGetStudySummaryQuery();

  const displayName =
    user?.profile?.displayName?.trim() || user?.username || 'Bạn';
  const dailyMinutesGoal = user?.profile?.dailyMinutesGoal ?? 15;

  const dueCount = summary?.dueCount ?? 0;
  const masteredCount = summary?.masteredCount ?? 0;
  const accuracyPercent = summary?.accuracyPercent ?? 0;

  const continueItems: ContinueLearningItem[] = (
    summary?.continueSets ?? []
  ).map((set) => {
    const meta = [
      `${set.cardCount} thẻ`,
      set.cefrLevel ? `Trình độ ${set.cefrLevel}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    const learningCount = set.learningCount ?? 0;
    const progressLabel =
      set.masteredCount > 0 || learningCount === 0
        ? `${set.masteredCount}/${set.cardCount} đã thuộc`
        : `${learningCount}/${set.cardCount} đang học`;

    const actionLabel =
      set.progressPercent >= 100
        ? 'Ôn lại'
        : set.lastStudiedAt || set.progressPercent > 0
          ? 'Học tiếp'
          : 'Bắt đầu';

    return {
      id: set.id,
      title: set.title,
      subtitle: meta,
      progressLabel,
      progressPercent: set.progressPercent,
      actionLabel,
      to: `/sets/${set.id}`,
    };
  });

  const weeklyDays: WeeklyDayStatus[] =
    summary?.weeklyDays && summary.weeklyDays.length === 7
      ? summary.weeklyDays.map((day) => ({
          label: day.label,
          state: day.state,
        }))
      : buildFallbackWeeklyDays();

  const recentNotes: RecentNoteItem[] = [];

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-10">
      <HomeHeaderSection
        displayName={displayName}
        dueCount={dueCount}
        masteredCount={masteredCount}
        accuracyPercent={accuracyPercent}
        dailyMinutesGoal={dailyMinutesGoal}
      />

      <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <ContinueLearningCard items={continueItems} />
        <HomeSidebarWidgets
          aiRemainingQuota={10}
          aiDailyLimit={10}
          weeklyDays={weeklyDays}
          recentNotes={recentNotes}
        />
      </div>
    </div>
  );
}
