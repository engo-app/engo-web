import { cn } from '@/lib/utils';

const FEATURES = [
  {
    title: 'Flashcard & Lặp lại ngắt quãng',
    description:
      'Hệ thống tự động lên lịch ôn tập đúng thời điểm bạn sắp quên, giúp ghi nhớ từ vựng bền vững mà không cần nhồi nhét.',
  },
  {
    title: 'Ngữ pháp bằng sơ đồ dòng thời gian',
    description:
      'Trực quan hóa 12 thì và các cấu trúc câu phức tạp qua trục thời gian tối giản, dễ hiểu ngay từ lần xem đầu tiên.',
  },
  {
    title: 'AI tạo bộ đề theo chủ đề',
    description:
      'Nhập chủ đề công việc hoặc sở thích bất kỳ, AI sẽ biên soạn ngay bộ thẻ từ vựng kèm phiên âm và ngữ cảnh thực tế.',
  },
] as const;

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="scroll-mt-20 border-t border-border px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="mx-auto grid max-w-[1024px] grid-cols-1 gap-8 md:grid-cols-3 md:gap-0">
        {FEATURES.map((feature, index) => (
          <div
            key={feature.title}
            className={cn(
              index === 0 && 'md:pr-8',
              index === 1 &&
                'border-t border-border pt-8 md:border-t-0 md:border-l md:px-8 md:pt-0',
              index === 2 &&
                'border-t border-border pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-8',
            )}
          >
            <h2 className="font-heading text-[20px] leading-[1.3] font-semibold tracking-[-0.02em] text-foreground">
              {feature.title}
            </h2>
            <p className="mt-3 text-sm leading-[1.6] text-muted-foreground">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
