import type { CefrLevel } from '@/features/user/meApi';

export interface GrammarTimelinePoint {
  id: string;
  /** Vị trí tương đối trên trục thời gian (10 -> 90%) */
  positionPercent: number;
  label: string;
  emphasized?: boolean;
  exampleEn: string;
  exampleVi: string;
  explanation: string;
}

export interface GrammarTimelineConfig {
  /** Vẽ đoạn nối cam giữa 2 vị trí % trên trục (nếu thì diễn tả quá trình) */
  spanRange?: { fromPercent: number; toPercent: number };
  points: GrammarTimelinePoint[];
}

export interface GrammarFormulaItem {
  kind: 'affirmative' | 'negative' | 'interrogative';
  label: string;
  symbol: '+' | '−' | '?';
  structure: string;
  example: string;
}

export interface GrammarUsageItem {
  title: string;
  exampleEn: string;
  exampleVi: string;
}

export interface GrammarMistakeItem {
  wrong: string;
  correct: string;
  note: string;
}

export interface GrammarQuizQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface GrammarLessonDetail {
  slug: string;
  title: string;
  categoryTitle: string;
  cefrLevel: CefrLevel;
  shortFormula: string;
  timeline: GrammarTimelineConfig;
  formulas: GrammarFormulaItem[];
  usages: GrammarUsageItem[];
  signals: string[];
  mistakes: GrammarMistakeItem[];
  initialNotes: string[];
  quiz: GrammarQuizQuestion[];
}

export const MOCK_GRAMMAR_LESSONS: Record<string, GrammarLessonDetail> = {
  'present-perfect': {
    slug: 'present-perfect',
    title: 'Thì hiện tại hoàn thành',
    categoryTitle: 'Các thì cơ bản',
    cefrLevel: 'A2',
    shortFormula: 'S + have / has + V3/ed',
    timeline: {
      spanRange: { fromPercent: 28, toPercent: 63 },
      points: [
        {
          id: 'past-start',
          positionPercent: 28,
          label: 'Bắt đầu ở quá khứ',
          exampleEn: 'I started living in Ho Chi Minh City in 2021.',
          exampleVi: 'Tôi bắt đầu sống ở TP. Hồ Chí Minh từ năm 2021.',
          explanation:
            'Mốc khởi đầu xảy ra trong quá khứ nhưng không nhấn mạnh thời điểm kết thúc.',
        },
        {
          id: 'present-link',
          positionPercent: 63,
          label: 'Còn liên quan đến hiện tại',
          emphasized: true,
          exampleEn: 'I have lived in Ho Chi Minh City since 2021.',
          exampleVi: 'Tôi đã sống ở TP. Hồ Chí Minh từ năm 2021 (đến nay).',
          explanation:
            'Hành động kéo dài tới hiện tại hoặc để lại kết quả rõ rệt ngay lúc nói.',
        },
      ],
    },
    formulas: [
      {
        kind: 'affirmative',
        label: 'Khẳng định',
        symbol: '+',
        structure: 'S + have / has + V3/ed',
        example: 'She has finished the report.',
      },
      {
        kind: 'negative',
        label: 'Phủ định',
        symbol: '−',
        structure: 'S + have / has + not + V3/ed',
        example: 'They have not (haven’t) arrived yet.',
      },
      {
        kind: 'interrogative',
        label: 'Nghi vấn',
        symbol: '?',
        structure: 'Have / Has + S + V3/ed?',
        example: 'Have you ever visited Da Nang?',
      },
    ],
    usages: [
      {
        title: 'Hành động bắt đầu trong quá khứ và còn tiếp tục ở hiện tại',
        exampleEn: 'I have lived in Ho Chi Minh City since 2021.',
        exampleVi: 'Tôi đã sống ở TP. Hồ Chí Minh từ năm 2021.',
      },
      {
        title: 'Trải nghiệm hoặc kinh nghiệm tính đến thời điểm hiện tại',
        exampleEn: 'She has visited Ha Long Bay twice.',
        exampleVi: 'Cô ấy đã đến thăm Vịnh Hạ Long hai lần.',
      },
      {
        title: 'Hành động vừa mới xảy ra hoặc để lại kết quả ở hiện tại',
        exampleEn: 'I have just finished my grammar assignment.',
        exampleVi: 'Tôi vừa mới hoàn thành bài tập ngữ pháp.',
      },
    ],
    signals: [
      'since',
      'for',
      'already',
      'just',
      'yet',
      'ever',
      'never',
      'recently',
    ],
    mistakes: [
      {
        wrong: 'I have seen him yesterday.',
        correct: 'I saw him yesterday.',
        note: 'Không dùng Hiện tại hoàn thành với mốc thời gian quá khứ xác định (yesterday, last week, in 2020).',
      },
    ],
    initialNotes: [
      'Phân biệt since (mốc thời gian) và for (khoảng thời gian)',
      'Nhớ dùng V3/ed cho động từ bất quy tắc: see → seen, go → gone',
    ],
    quiz: [
      {
        id: 'pp-q1',
        prompt: 'She ___ in this company for five years.',
        options: ['works', 'worked', 'has worked', 'is working'],
        correctIndex: 2,
        explanation:
          'Có "for five years" (khoảng thời gian kéo dài tới hiện tại) → dùng Hiện tại hoàn thành "has worked".',
      },
      {
        id: 'pp-q2',
        prompt: 'Have you ___ your homework yet?',
        options: ['finish', 'finished', 'finishing', 'finishes'],
        correctIndex: 1,
        explanation:
          'Trong câu nghi vấn Hiện tại hoàn thành (Have + S + V3/ed), động từ phải ở dạng V3/ed → "finished".',
      },
      {
        id: 'pp-q3',
        prompt: 'We have known each other ___ 2019.',
        options: ['for', 'since', 'ago', 'last'],
        correctIndex: 1,
        explanation:
          '"2019" là một mốc thời gian cụ thể → dùng "since" (còn "for" đi với khoảng thời gian).',
      },
      {
        id: 'pp-q4',
        prompt: 'Chọn câu đúng ngữ pháp:',
        options: [
          'I have met her yesterday.',
          'I met her yesterday.',
          'I have meet her yesterday.',
          'I am meeting her yesterday.',
        ],
        correctIndex: 1,
        explanation:
          'Có mốc thời gian đã chấm dứt trong quá khứ "yesterday" → bắt buộc dùng Quá khứ đơn "I met her yesterday."',
      },
    ],
  },

  'present-simple': {
    slug: 'present-simple',
    title: 'Thì hiện tại đơn',
    categoryTitle: 'Các thì cơ bản',
    cefrLevel: 'A1',
    shortFormula: 'S + V(s/es)',
    timeline: {
      points: [
        {
          id: 'habit-past',
          positionPercent: 25,
          label: 'Lặp lại trước đây',
          exampleEn: 'Every morning, I drink a cup of coffee.',
          exampleVi: 'Mỗi sáng tôi đều uống một tách cà phê.',
          explanation: 'Thói quen đã diễn ra đều đặn trong quá khứ.',
        },
        {
          id: 'habit-now',
          positionPercent: 50,
          label: 'Hiện tại (thói quen)',
          emphasized: true,
          exampleEn: 'The sun rises in the east.',
          exampleVi: 'Mặt trời mọc ở hướng đông.',
          explanation:
            'Diễn tả sự thật hiển nhiên, lịch trình cố định hoặc thói quen lặp đi lặp lại.',
        },
        {
          id: 'habit-future',
          positionPercent: 75,
          label: 'Tiếp tục lặp lại',
          exampleEn: 'The train leaves at 8:00 AM tomorrow.',
          exampleVi: 'Chuyến tàu khởi hành lúc 8 giờ sáng mai.',
          explanation: 'Lịch trình cố định sẽ tiếp diễn đều đặn.',
        },
      ],
    },
    formulas: [
      {
        kind: 'affirmative',
        label: 'Khẳng định',
        symbol: '+',
        structure: 'S + V(s/es) (hoặc am / is / are)',
        example: 'He studies English every evening.',
      },
      {
        kind: 'negative',
        label: 'Phủ định',
        symbol: '−',
        structure: 'S + do / does + not + V-inf',
        example: 'She does not (doesn’t) like coffee.',
      },
      {
        kind: 'interrogative',
        label: 'Nghi vấn',
        symbol: '?',
        structure: 'Do / Does + S + V-inf?',
        example: 'Do you work on Saturdays?',
      },
    ],
    usages: [
      {
        title: 'Thói quen, hành động lặp đi lặp lại hằng ngày',
        exampleEn: 'I practice vocabulary for 15 minutes every day.',
        exampleVi: 'Tôi luyện từ vựng 15 phút mỗi ngày.',
      },
      {
        title: 'Sự thật hiển nhiên, chân lý khoa học',
        exampleEn: 'Water boils at 100 degrees Celsius.',
        exampleVi: 'Nước sôi ở 100 độ C.',
      },
    ],
    signals: ['always', 'usually', 'often', 'sometimes', 'never', 'every day'],
    mistakes: [
      {
        wrong: 'She don’t like spicy food.',
        correct: 'She doesn’t like spicy food.',
        note: 'Chủ ngữ ngôi thứ ba số ít (he / she / it) phải dùng trợ động từ "does / doesn’t".',
      },
    ],
    initialNotes: ['Nhớ thêm -s / -es cho động từ khi chủ ngữ là he, she, it.'],
    quiz: [
      {
        id: 'ps-q1',
        prompt: 'My brother ___ to the gym three times a week.',
        options: ['go', 'goes', 'going', 'went'],
        correctIndex: 1,
        explanation:
          'Chủ ngữ số ít "My brother" + thói quen "three times a week" → thêm -es thành "goes".',
      },
      {
        id: 'ps-q2',
        prompt: '___ she speak Japanese?',
        options: ['Do', 'Does', 'Is', 'Has'],
        correctIndex: 1,
        explanation:
          'Câu hỏi với động từ thường "speak" và chủ ngữ "she" → dùng trợ động từ "Does".',
      },
      {
        id: 'ps-q3',
        prompt: 'Water ___ at 0 degrees Celsius.',
        options: ['freeze', 'freezes', 'freezing', 'froze'],
        correctIndex: 1,
        explanation:
          'Chân lý khoa học dùng Hiện tại đơn; "Water" là danh từ không đếm được → "freezes".',
      },
    ],
  },
};

export function getMockGrammarLesson(slug: string): GrammarLessonDetail {
  return MOCK_GRAMMAR_LESSONS[slug] ?? MOCK_GRAMMAR_LESSONS['present-perfect'];
}
