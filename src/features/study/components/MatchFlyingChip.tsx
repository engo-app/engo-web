import { Check } from 'lucide-react';
import { motion } from 'motion/react';

export interface FlyingChipData {
  id: string;
  term: string;
  definition: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
}

interface MatchFlyingChipProps {
  chip: FlyingChipData;
  onArrive: (id: string) => void;
}

export function MatchFlyingChip({ chip, onArrive }: MatchFlyingChipProps) {
  // Đỉnh vòng cung nhô cao rõ nét để mắt theo dõi trọn quỹ đạo bay vào khay phải
  const peakY = Math.min(chip.startY, chip.targetY) - 78;
  const midX = chip.startX + (chip.targetX - chip.startX) * 0.42;

  return (
    <motion.div
      aria-hidden="true"
      initial={{
        x: chip.startX,
        y: chip.startY,
        scale: 0.92,
        opacity: 0.95,
      }}
      animate={{
        x: [chip.startX, midX, chip.targetX, chip.targetX],
        y: [chip.startY, peakY, chip.targetY, chip.targetY],
        scale: [0.92, 1.12, 0.96, 0.84],
        opacity: [0.95, 1, 1, 0],
      }}
      transition={{
        duration: 0.92,
        times: [0, 0.34, 0.86, 1],
        ease: [0.22, 1, 0.36, 1],
      }}
      onAnimationComplete={() => onArrive(chip.id)}
      className="pointer-events-none fixed top-0 left-0 z-50 -translate-x-1/2 -translate-y-1/2"
    >
      <div className="flex max-w-[250px] items-center gap-2 rounded-full border-2 border-ok bg-[#ecfdf5] px-4 py-2.5 text-[13px] shadow-[0_16px_34px_-6px_rgba(21,128,61,0.4)]">
        <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-ok text-white">
          <Check className="size-3" strokeWidth={3} />
        </span>
        <span className="truncate font-heading font-semibold text-foreground">
          {chip.term}
        </span>
        <span className="text-ok/60">·</span>
        <span className="truncate text-foreground-soft">{chip.definition}</span>
      </div>
    </motion.div>
  );
}
