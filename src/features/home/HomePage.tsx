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

function buildWeeklyDays(): WeeklyDayStatus[] {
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

  const displayName =
    user?.profile?.displayName?.trim() || user?.username || 'Bạn';
  const dailyMinutesGoal = user?.profile?.dailyMinutesGoal ?? 15;

  const continueItems: ContinueLearningItem[] = [];
  const recentNotes: RecentNoteItem[] = [];
  const weeklyDays = buildWeeklyDays();

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-10">
      <HomeHeaderSection
        displayName={displayName}
        dueCount={0}
        masteredCount={0}
        accuracyPercent={0}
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
