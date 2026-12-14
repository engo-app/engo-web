import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

const DEMO_TABS = [
  { id: 'flashcard', label: 'Flashcard' },
  { id: 'grammar', label: 'Sơ đồ ngữ pháp' },
  { id: 'ai', label: 'AI tạo bộ đề' },
] as const;

type DemoTabId = (typeof DEMO_TABS)[number]['id'];

const AI_PREVIEW_CARDS = [
  {
    term: 'negotiate',
    ipa: '/nɪˈɡoʊ.ʃi.eɪt/',
    meaning: 'đàm phán, thương lượng',
  },
  { term: 'agenda', ipa: '/əˈdʒen.də/', meaning: 'chương trình cuộc họp' },
  { term: 'deadline', ipa: '/ˈded.laɪn/', meaning: 'hạn chót hoàn thành' },
] as const;

export function InteractiveDemoShowcase() {
  const [activeTab, setActiveTab] = useState<DemoTabId>('flashcard');

  const handleSpeak = (word: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section id="demo" className="scroll-mt-20 px-4 pb-16 sm:px-6 sm:pb-24">
      <div className="mx-auto max-w-[1024px] rounded-[16px] border border-border bg-gallery p-4 sm:p-10">
        {/* Thanh chuyển chế độ xem thử dạng Pill trượt */}
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="Chế độ xem thử"
            className="inline-flex max-w-full items-center overflow-x-auto rounded-full bg-track-pill p-1"
          >
            {DEMO_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'relative z-10 cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors sm:px-4',
                    isActive
                      ? 'text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="landing-demo-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-primary"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Khung trình diễn nội dung màu trắng */}
        <div className="mt-6 rounded-[28px] border border-border bg-background p-6 sm:mt-8 sm:rounded-[48px] sm:p-10">
          {activeTab === 'flashcard' && (
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>Giao tiếp công sở · 40 thẻ</span>
                <span className="tabular-nums">12 / 40</span>
              </div>

              <div className="py-12 text-center sm:py-20">
                <p className="font-heading text-[36px] leading-none font-semibold tracking-[-0.03em] text-foreground sm:text-[44px]">
                  negotiate
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    /nɪˈɡoʊ.ʃi.eɪt/ · động từ
                  </span>
                  <button
                    type="button"
                    aria-label="Phát âm từ negotiate"
                    onClick={() => handleSpeak('negotiate')}
                    className="inline-flex cursor-pointer items-center justify-center rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Volume2 className="size-4" strokeWidth={1.6} />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5">
                <span className="text-sm font-medium text-foreground">
                  đàm phán, thương lượng
                </span>
                <span className="text-[13px] font-medium tracking-[-0.01em] text-brand">
                  Ôn lại sau 3 ngày
                </span>
              </div>
            </div>
          )}

          {activeTab === 'grammar' && (
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>Ngữ pháp cốt lõi · 12 thì tiếng Anh</span>
                <span>Trình độ B1</span>
              </div>

              <div className="py-10 sm:py-16">
                <p className="text-center font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
                  Present Perfect — Hiện tại hoàn thành
                </p>
                <div className="mx-auto mt-8 max-w-[560px]">
                  <div className="relative flex items-center justify-between">
                    <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />
                    <div className="absolute top-1/2 left-[18%] h-[3px] w-[32%] -translate-y-1/2 rounded-full bg-brand" />
                    <div className="relative z-10 flex flex-col items-center gap-2 bg-background px-2">
                      <span className="size-2.5 rounded-full bg-brand" />
                      <span className="text-xs text-muted-foreground">
                        Quá khứ
                      </span>
                    </div>
                    <div className="relative z-10 flex flex-col items-center gap-2 bg-background px-2">
                      <span className="size-3 rounded-full border-2 border-brand bg-background" />
                      <span className="text-xs font-medium text-foreground">
                        Hiện tại
                      </span>
                    </div>
                    <div className="relative z-10 flex flex-col items-center gap-2 bg-background px-2">
                      <span className="size-2.5 rounded-full bg-border-strong" />
                      <span className="text-xs text-muted-foreground">
                        Tương lai
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5">
                <span className="text-sm font-medium text-foreground">
                  I have worked here since 2022.
                </span>
                <span className="text-[13px] font-medium tracking-[-0.01em] text-brand">
                  S + have/has + V3/ed
                </span>
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>AI Studio · Chủ đề: Giao tiếp công sở (B1)</span>
                <span className="tabular-nums">3 / 20 thẻ xem trước</span>
              </div>

              <div className="divide-y divide-border py-6 sm:py-10">
                {AI_PREVIEW_CARDS.map((card) => (
                  <div
                    key={card.term}
                    className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground">
                        {card.term}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {card.ipa}
                      </span>
                    </div>
                    <span className="text-sm text-foreground-soft">
                      {card.meaning}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5">
                <span className="text-sm font-medium text-foreground">
                  Bản nháp có thể chỉnh sửa trước khi lưu
                </span>
                <span className="text-[13px] font-medium tracking-[-0.01em] text-brand">
                  Miễn phí 10 lượt/ngày
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
