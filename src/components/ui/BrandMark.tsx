import { AGENCY_BRAND } from '../../config/brand';

interface BrandMarkProps {
  compact?: boolean;
  subtitle?: string;
}

export function BrandMark({ compact = false, subtitle }: BrandMarkProps) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 select-none">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-accent)] bg-[var(--accent-primary-muted)]">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 5.5L12 19.5L20 5.5"
            stroke="#10f48b"
            strokeWidth="2.4"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M8.5 5.5L12 11.5L15.5 5.5"
            stroke="#22d3ee"
            strokeWidth="2"
            strokeLinecap="square"
          />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold tracking-[0.14em] text-[var(--text-primary)]">
              {AGENCY_BRAND.name}
            </span>
            <span className="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider bg-[var(--bg-surface-elevated)] text-[var(--accent-secondary)] border border-[var(--border-subtle)]">
              Portal
            </span>
          </div>
          {subtitle && (
            <p className="truncate text-[11px] text-[var(--text-muted)]">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
