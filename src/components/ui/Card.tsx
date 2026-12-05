import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export function Card({
  children,
  className = '',
  interactive = false,
  onClick,
}: CardProps) {
  const interactiveClasses = interactive
    ? 'cursor-pointer transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)]'
    : '';

  if (onClick) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        }}
        className={`surface-card focus-ring ${interactiveClasses} ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div className={`surface-card ${interactiveClasses} ${className}`}>
      {children}
    </div>
  );
}
