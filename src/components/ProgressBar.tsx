interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
  size?: 'sm' | 'md';
  tone?: 'brand' | 'accent';
}

export function ProgressBar({
  value,
  max,
  label,
  size = 'md',
  tone = 'brand',
}: ProgressBarProps) {
  const safeMax = Math.max(1, max);
  const clamped = Math.min(safeMax, Math.max(0, value));
  const ratio = clamped / safeMax;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      className={`w-full overflow-hidden bg-[var(--rule)] ${
        size === 'sm' ? 'h-[3px]' : 'h-[5px]'
      }`}
    >
      <div
        className={`h-full w-full origin-left transition-transform duration-300 ${
          tone === 'accent' ? 'bg-[var(--mark)]' : 'bg-[var(--signal)]'
        }`}
        style={{
          transform: `scaleX(${ratio})`,
          transitionTimingFunction: 'var(--ease-out)',
        }}
      />
    </div>
  );
}
