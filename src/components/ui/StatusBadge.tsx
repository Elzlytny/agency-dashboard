import type {
  ApprovalStatus,
  ConversationStatus,
  PriorityLevel,
  ProjectStatus,
  RequestStatus,
  RequestType,
} from '../../types/domain';

type BadgeTone = 'green' | 'cyan' | 'amber' | 'red' | 'neutral';

const TONE_CLASSES: Record<BadgeTone, string> = {
  green:
    'bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)] border-[var(--border-accent)]',
  cyan:
    'bg-[var(--accent-secondary-muted)] text-[var(--accent-secondary)] border-[var(--border-cyan)]',
  amber:
    'bg-[var(--status-warning-muted)] text-amber-300 border-amber-500/30',
  red:
    'bg-[var(--status-danger-muted)] text-[var(--status-danger)] border-[var(--border-danger)]',
  neutral:
    'bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] border-[var(--border-default)]',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  green: 'bg-[var(--accent-primary)]',
  cyan: 'bg-[var(--accent-secondary)]',
  amber: 'bg-amber-400',
  red: 'bg-[var(--status-danger)]',
  neutral: 'bg-[var(--text-subtle)]',
};

export function Badge({
  label,
  tone = 'neutral',
  dot = false,
  className = '',
}: {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {dot && (
        <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`} />
      )}
      {label}
    </span>
  );
}

export function getProjectStatusTone(status: ProjectStatus): BadgeTone {
  switch (status) {
    case 'In Progress':
      return 'cyan';
    case 'Awaiting Approval':
      return 'amber';
    case 'Completed':
      return 'green';
    case 'On Hold':
      return 'red';
  }
}

export function getApprovalTone(status: ApprovalStatus): BadgeTone {
  switch (status) {
    case 'Approved':
      return 'green';
    case 'Pending Review':
      return 'amber';
    case 'Changes Requested':
      return 'red';
  }
}

export function getPriorityTone(priority: PriorityLevel): BadgeTone {
  switch (priority) {
    case 'Critical':
      return 'red';
    case 'High':
      return 'amber';
    case 'Medium':
      return 'cyan';
    case 'Low':
      return 'neutral';
  }
}

export function getRequestTypeTone(type: RequestType): BadgeTone {
  switch (type) {
    case 'Bug Report':
      return 'red';
    case 'Change Request':
      return 'cyan';
    case 'Minor Revision':
      return 'neutral';
  }
}

export function getRequestStatusTone(status: RequestStatus): BadgeTone {
  switch (status) {
    case 'Submitted':
      return 'amber';
    case 'Under Review':
      return 'cyan';
    case 'Scheduled':
      return 'cyan';
    case 'Resolved':
      return 'green';
  }
}

export function getConversationStatusTone(
  status: ConversationStatus,
): BadgeTone {
  switch (status) {
    case 'Awaiting Client':
      return 'amber';
    case 'Active':
      return 'cyan';
    case 'Resolved':
      return 'green';
  }
}
