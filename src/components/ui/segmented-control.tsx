import { useId, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: ReactNode;
}

interface SegmentedControlProps<T extends string | number> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  onOptionHover?: (value: T | null) => void;
  ariaLabel?: string;
  size?: 'xs' | 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
  buttonClassName?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md', { track: string; btn: string }> =
  {
    xs: {
      track: 'gap-0.5 p-0.5',
      btn: 'px-2.5 py-1 text-xs',
    },
    sm: {
      track: 'gap-0.5 p-1',
      btn: 'px-3.5 py-1.5 text-xs',
    },
    md: {
      track: 'gap-1 p-1',
      btn: 'px-3.5 py-1.5 text-[13px] tracking-[-0.01em]',
    },
  };

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  onOptionHover,
  ariaLabel,
  size = 'md',
  fullWidth = false,
  className,
  buttonClassName,
}: SegmentedControlProps<T>) {
  const uniqueId = useId();
  const pillLayoutId = `segmented-pill-${uniqueId}`;
  const styles = SIZE_CLASSES[size];

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onMouseLeave={onOptionHover ? () => onOptionHover(null) : undefined}
      style={
        fullWidth
          ? {
              gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
            }
          : undefined
      }
      className={cn(
        'rounded-full bg-track-pill',
        fullWidth ? 'grid w-full' : 'inline-flex w-fit flex-wrap items-center',
        styles.track,
        className,
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            role="tab"
            aria-selected={isActive}
            onMouseEnter={
              onOptionHover ? () => onOptionHover(option.value) : undefined
            }
            onFocus={
              onOptionHover ? () => onOptionHover(option.value) : undefined
            }
            onClick={() => onChange(option.value)}
            className={cn(
              'relative z-10 cursor-pointer rounded-full text-center font-medium whitespace-nowrap transition-colors tabular-nums',
              styles.btn,
              isActive
                ? 'text-primary-foreground'
                : 'text-foreground-soft hover:text-foreground',
              buttonClassName,
            )}
          >
            {isActive && (
              <motion.span
                layoutId={pillLayoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-full bg-primary"
              />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
