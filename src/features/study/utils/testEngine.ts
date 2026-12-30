import type { CardItem } from '@/features/library/types';
import type { SessionAnswerItem } from '../studyApi';
import { isTypingAnswerCorrect, shuffleArray } from './learnEngine';

export type TestQuestionType = 'mcq' | 'true_false' | 'typing';

export interface TestConfig {
  questionCount: number;
  types: TestQuestionType[];
  /** null = không giới hạn (đếm xuôi), số phút > 0 = đếm ngược */
  timeLimitMinutes: number | null;
}

export interface TestMcqOption {
  id: string;
  letter: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
}

export interface TestQuestion {
  id: string;
  index: number;
  cardId: string;
  type: TestQuestionType;
  term: string;
  definition: string;
  ipa: string | null;
  exampleSentence: string | null;
  /** Chỉ có ở dạng 'mcq' */
  options?: TestMcqOption[];
  /** Chỉ có ở dạng 'true_false' */
  displayedDefinition?: string;
  isStatementTrue?: boolean;
}

export interface GradedTestItem {
  question: TestQuestion;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  isUnanswered: boolean;
  isFlagged: boolean;
}

export interface TestGradedResult {
  totalItems: number;
  correctItems: number;
  wrongItems: number;
  unansweredItems: number;
  scorePercent: number;
  durationSec: number;
  items: GradedTestItem[];
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const TEST_QUESTION_TYPE_LABELS: Record<TestQuestionType, string> = {
  mcq: 'Trắc nghiệm',
  true_false: 'Đúng / Sai',
  typing: 'Gõ từ tiếng Anh',
};

export function buildTestCountPresets(totalCards: number): number[] {
  if (totalCards <= 0) return [];
  const candidates = [5, 10, 15, 20, totalCards];
  return Array.from(
    new Set(candidates.filter((n) => n >= 1 && n <= totalCards)),
  ).sort((a, b) => a - b);
}

function buildTestMcqOptions(
  targetCard: CardItem,
  allCards: readonly CardItem[],
): TestMcqOption[] {
  const seen = new Set<string>([targetCard.definition.trim().toLowerCase()]);
  const distractors: Array<{ id: string; text: string; isCorrect: boolean }> =
    [];

  for (const card of shuffleArray(allCards)) {
    if (card.id === targetCard.id) continue;
    const normalized = card.definition.trim().toLowerCase();
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    distractors.push({
      id: card.id,
      text: card.definition,
      isCorrect: false,
    });
    if (distractors.length === 3) break;
  }

  const rawOptions = shuffleArray([
    { id: targetCard.id, text: targetCard.definition, isCorrect: true },
    ...distractors,
  ]);

  return rawOptions.map((opt, idx) => ({
    ...opt,
    letter: LETTERS[idx] ?? 'D',
  }));
}

function buildTrueFalsePayload(
  targetCard: CardItem,
  allCards: readonly CardItem[],
): { displayedDefinition: string; isStatementTrue: boolean } {
  const otherCards = allCards.filter(
    (card) =>
      card.id !== targetCard.id &&
      card.definition.trim().toLowerCase() !==
        targetCard.definition.trim().toLowerCase(),
  );

  // Nếu bộ thẻ không có nghĩa khác để tạo câu Sai -> buộc câu Đúng
  const shouldBeTrue = otherCards.length === 0 || Math.random() < 0.5;
  if (shouldBeTrue) {
    return {
      displayedDefinition: targetCard.definition,
      isStatementTrue: true,
    };
  }

  const wrongCard = otherCards[Math.floor(Math.random() * otherCards.length)];
  return {
    displayedDefinition: wrongCard.definition,
    isStatementTrue: false,
  };
}

/**
 * Tự sinh đề kiểm tra từ danh sách thẻ và cấu hình người dùng chọn.
 * Chia đều các dạng câu hỏi được bật, giữ thứ tự dễ làm (Trắc nghiệm -> Đúng/Sai -> Gõ từ).
 */
export function buildTestQuestions(
  cards: readonly CardItem[],
  config: TestConfig,
  allPoolCards: readonly CardItem[] = cards,
): TestQuestion[] {
  if (cards.length === 0) return [];

  const enabledTypes: TestQuestionType[] =
    config.types.length > 0 ? config.types : ['mcq', 'true_false', 'typing'];

  const safeCount = Math.min(cards.length, Math.max(1, config.questionCount));
  const selectedCards = shuffleArray(cards).slice(0, safeCount);

  // Nếu bộ thẻ chỉ có 1 thẻ thì không sinh được đáp án nhiễu cho MCQ -> ưu tiên dạng khác nếu có
  const effectiveTypes =
    allPoolCards.length < 2 && enabledTypes.length > 1
      ? enabledTypes.filter((t) => t !== 'mcq')
      : enabledTypes;

  // Phân bổ xen kẽ rồi sắp theo thứ tự tự nhiên: mcq -> true_false -> typing
  const typeOrder: Record<TestQuestionType, number> = {
    mcq: 0,
    true_false: 1,
    typing: 2,
  };

  const assigned = selectedCards.map((card, i) => ({
    card,
    type: effectiveTypes[i % effectiveTypes.length],
  }));

  assigned.sort((a, b) => typeOrder[a.type] - typeOrder[b.type]);

  return assigned.map(({ card, type }, idx) => {
    const base = {
      id: `q-${idx + 1}-${card.id}`,
      index: idx + 1,
      cardId: card.id,
      type,
      term: card.term,
      definition: card.definition,
      ipa: card.ipa,
      exampleSentence: card.exampleSentence,
    };

    if (type === 'mcq') {
      return {
        ...base,
        options: buildTestMcqOptions(card, allPoolCards),
      };
    }

    if (type === 'true_false') {
      const tf = buildTrueFalsePayload(card, allPoolCards);
      return {
        ...base,
        displayedDefinition: tf.displayedDefinition,
        isStatementTrue: tf.isStatementTrue,
      };
    }

    return base;
  });
}

export function gradeTest(
  questions: readonly TestQuestion[],
  answersMap: Readonly<Record<string, string>>,
  flaggedIds: ReadonlySet<string>,
  durationSec: number,
): TestGradedResult {
  const items: GradedTestItem[] = questions.map((question) => {
    const rawUserAnswer = (answersMap[question.id] ?? '').trim();
    const isUnanswered = rawUserAnswer.length === 0;
    const isFlagged = flaggedIds.has(question.id);

    if (question.type === 'mcq') {
      const correctAnswer = question.definition;
      const isCorrect = !isUnanswered && rawUserAnswer === correctAnswer;
      return {
        question,
        userAnswer: rawUserAnswer,
        correctAnswer,
        isCorrect,
        isUnanswered,
        isFlagged,
      };
    }

    if (question.type === 'true_false') {
      const correctAnswer = question.isStatementTrue ? 'Đúng' : 'Sai';
      const isCorrect = !isUnanswered && rawUserAnswer === correctAnswer;
      return {
        question,
        userAnswer: rawUserAnswer,
        correctAnswer,
        isCorrect,
        isUnanswered,
        isFlagged,
      };
    }

    // typing
    const correctAnswer = question.term;
    const isCorrect =
      !isUnanswered && isTypingAnswerCorrect(rawUserAnswer, correctAnswer);
    return {
      question,
      userAnswer: rawUserAnswer,
      correctAnswer,
      isCorrect,
      isUnanswered,
      isFlagged,
    };
  });

  const totalItems = items.length;
  const correctItems = items.filter((item) => item.isCorrect).length;
  const unansweredItems = items.filter((item) => item.isUnanswered).length;
  const wrongItems = totalItems - correctItems;
  const scorePercent =
    totalItems > 0 ? Math.round((correctItems / totalItems) * 100) : 0;

  return {
    totalItems,
    correctItems,
    wrongItems,
    unansweredItems,
    scorePercent,
    durationSec: Math.max(1, Math.round(durationSec)),
    items,
  };
}

/**
 * Chuyển kết quả chấm điểm sang định dạng lưu DB của POST /api/v1/study/sessions
 */
export function toSessionAnswerItems(
  graded: TestGradedResult,
): SessionAnswerItem[] {
  return graded.items.map(
    ({ question, userAnswer, correctAnswer, isCorrect }) => {
      let prompt = question.term;
      let explanation: string | undefined;

      if (question.type === 'true_false') {
        prompt = `${question.term} = ${question.displayedDefinition ?? question.definition}`;
        explanation = question.isStatementTrue
          ? `Chính xác: "${question.term}" có nghĩa là "${question.definition}".`
          : `Sai: "${question.term}" có nghĩa đúng là "${question.definition}".`;
      } else if (question.type === 'typing') {
        prompt = question.definition;
        explanation = question.ipa
          ? `Đáp án đúng: ${question.term} (${question.ipa})`
          : `Đáp án đúng: ${question.term}`;
      } else {
        explanation = question.exampleSentence
          ? `Ví dụ: ${question.exampleSentence}`
          : undefined;
      }

      return {
        cardId: question.cardId,
        prompt,
        correctAnswer,
        userAnswer: userAnswer || '(Chưa trả lời)',
        isCorrect,
        explanation,
      };
    },
  );
}

/** Format số giây sang mm:ss (VD: 522 -> "08:42") chuẩn Figma Frame 10 & 15 */
export function formatTestClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
