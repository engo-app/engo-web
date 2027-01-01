export interface LearnCard {
  id: string;
  term: string;
  definition: string;
  ipa: string | null;
  partOfSpeech: string | null;
  exampleSentence: string | null;
  note: string | null;
  isStarred?: boolean;
}

export type LearnQuestionType = 'mcq' | 'typing';

export type LearnModeFilter = 'mixed' | 'mcq' | 'typing';

/**
 * 0 = Chưa thuộc (hỏi trắc nghiệm)
 * 1 = Đang nhận biết (hỏi gõ từ tiếng Anh)
 * 2 = Đã thuộc (hoàn thành thẻ)
 */
export type LearnMasteryLevel = 0 | 1 | 2;

export interface LearnOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildMcqOptions(
  targetCard: LearnCard,
  allCards: readonly LearnCard[],
): LearnOption[] {
  const seen = new Set<string>([targetCard.definition.trim().toLowerCase()]);
  const distractors: LearnOption[] = [];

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

  return shuffleArray([
    {
      id: targetCard.id,
      text: targetCard.definition,
      isCorrect: true,
    },
    ...distractors,
  ]);
}

export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^[.,!?;:'"]+|[.,!?;:'"]+$/g, '');
}

export function isTypingAnswerCorrect(
  input: string,
  expectedTerm: string,
): boolean {
  const normalizedInput = normalizeAnswer(input);
  const normalizedExpected = normalizeAnswer(expectedTerm);
  if (!normalizedInput || !normalizedExpected) return false;
  return normalizedInput === normalizedExpected;
}

export function splitExampleHighlight(
  sentence: string,
  term: string,
): Array<{ text: string; highlight: boolean }> {
  const trimmedTerm = term.trim();
  if (!trimmedTerm) {
    return [{ text: sentence, highlight: false }];
  }

  const escaped = trimmedTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = sentence.split(regex);

  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      highlight: part.toLowerCase() === trimmedTerm.toLowerCase(),
    }));
}
