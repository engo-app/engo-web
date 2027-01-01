import type {
  GrammarTimelineConfig,
  GrammarTimelinePoint,
  GrammarVisualSchema,
} from '../types';

export interface MarkdownSection {
  heading: string | null;
  ordered?: boolean;
  items: string[];
}

export function buildTimelineFromVisualSchema(
  schema: GrammarVisualSchema | null,
): GrammarTimelineConfig | null {
  if (!schema || schema.diagramType !== 'timeline') {
    return null;
  }

  const labels = schema.timelineLabels ?? [];
  const examples = schema.examples ?? [];
  const firstExample = examples[0];
  const secondExample = examples[1] ?? examples[0];

  const getExample = (index: number) => {
    const ex = examples[index] ?? firstExample;
    return {
      exampleEn: ex?.en ?? 'Xem ví dụ minh họa bên dưới bài học.',
      exampleVi: ex?.vi ?? '',
    };
  };

  if (schema.highlight === 'past-to-present') {
    const points: GrammarTimelinePoint[] = [
      {
        id: 'past-start',
        positionPercent: 28,
        label: labels[0] ?? 'Bắt đầu ở quá khứ',
        ...getExample(0),
        explanation:
          'Hành động khởi đầu từ một mốc trong quá khứ và kéo dài đến hiện tại.',
      },
      {
        id: 'present-link',
        positionPercent: 63,
        label: labels[1] ?? 'Kéo dài đến hiện tại',
        emphasized: true,
        ...getExample(1),
        explanation:
          'Còn liên quan trực tiếp hoặc để lại kết quả ở thời điểm hiện tại.',
      },
    ];

    return {
      spanRange: { fromPercent: 28, toPercent: 63 },
      points,
    };
  }

  if (schema.highlight === 'past-point') {
    const points: GrammarTimelinePoint[] = [
      {
        id: 'past-point',
        positionPercent: 30,
        label: labels[0] ?? 'Mốc quá khứ (đã xong)',
        emphasized: true,
        ...getExample(0),
        explanation:
          'Hành động xảy ra và chấm dứt hoàn toàn tại một mốc xác định trong quá khứ.',
      },
      {
        id: 'present-now',
        positionPercent: 60,
        label: labels[1] ?? 'Hiện tại',
        ...getExample(1),
        explanation:
          'Thời điểm hiện tại (lúc người nói kể lại sự việc đã qua).',
      },
    ];

    return { points };
  }

  // Mặc định (bao gồm 'recurring' như Hiện tại đơn)
  const points: GrammarTimelinePoint[] = [
    {
      id: 'point-past',
      positionPercent: 24,
      label: labels[0] ?? 'Quá khứ',
      ...getExample(0),
      explanation: 'Thói quen hoặc quy luật đã lặp lại từ trước đến nay.',
    },
    {
      id: 'point-now',
      positionPercent: 50,
      label: labels[1] ?? 'Hiện tại',
      emphasized: true,
      ...(secondExample
        ? { exampleEn: secondExample.en, exampleVi: secondExample.vi }
        : getExample(0)),
      explanation:
        'Đúng ở hiện tại — sự thật hiển nhiên hoặc lịch trình đều đặn.',
    },
    {
      id: 'point-future',
      positionPercent: 76,
      label: labels[2] ?? 'Tương lai',
      ...getExample(0),
      explanation: 'Tiếp tục lặp lại theo quy luật hoặc lịch trình cố định.',
    },
  ];

  return { points };
}

export function parseMarkdownSections(contentMd: string): MarkdownSection[] {
  const lines = contentMd.split(/\r?\n/);
  const sections: MarkdownSection[] = [];
  let current: MarkdownSection = { heading: null, items: [] };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('## ')) {
      if (current.heading || current.items.length > 0) {
        sections.push(current);
      }
      current = { heading: line.slice(3).trim(), items: [] };
      continue;
    }

    const numberedMatch = /^(\d+)\.\s+(.*)$/.exec(line);
    if (numberedMatch) {
      if (current.items.length === 0) {
        current.ordered = true;
      }
      current.items.push(current.ordered ? numberedMatch[2].trim() : line);
      continue;
    }

    const cleaned = line.startsWith('- ') ? line.slice(2).trim() : line;
    current.items.push(cleaned);
  }

  if (current.heading || current.items.length > 0) {
    sections.push(current);
  }

  return sections;
}
