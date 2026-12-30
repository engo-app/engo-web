import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { QuizTakeView } from './components/QuizTakeView';
import { buildMockQuizTake } from './data/mockQuizTake';
import type { SubmitQuizPayload } from './types';

export function QuizTakePage() {
  const { id } = useParams<{ id: string }>();

  const mockQuiz = useMemo(() => buildMockQuizTake(id ?? 'mock-quiz'), [id]);

  const handleSubmitMock = (payload: SubmitQuizPayload) => {
    const answered = payload.answers.filter(
      (item) =>
        Boolean(item.selectedOptionId) ||
        Boolean(item.textAnswer && item.textAnswer.trim().length > 0),
    ).length;

    toast.success(
      `Đã ghi nhận ${answered}/${payload.answers.length} câu (${payload.durationSec}s) — sẽ chấm điểm qua API ở ENGO-105!`,
    );
  };

  return (
    <QuizTakeView
      quiz={mockQuiz}
      backTo="/library"
      onSubmit={handleSubmitMock}
    />
  );
}
