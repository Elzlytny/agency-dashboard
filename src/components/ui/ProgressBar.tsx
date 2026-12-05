interface ProgressBarProps {
  value: number;
  tone?: 'green' | 'cyan';
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

export function ProgressBar({
  value,
  tone = 'green',
  size = 'md',
  showLabel = false,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const fillColor =
    tone === 'green' ? 'bg-[var(--accent-primary)]' : 'bg-[var(--accent-secondary)]';
  const height = size === 'sm' ? 'h-1.5' : 'h-2';

  return (
    <div className="flex items-center gap-3">
      <div
        className={`w-full overflow-hidden rounded-full bg-[var(--bg-base)] border border-[var(--border-subtle)] ${height}`}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${fillColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="font-mono-num text-xs font-medium text-[var(--text-secondary)] shrink-0">
          {clamped}%
        </span>
      )}
    </div>
  );
}
