import type {
  ApprovalStatus,
  ConversationStatus,
  PriorityLevel,
  ProjectStatus,
  RequirementCategory,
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

export function getProjectStatusLabel(status: ProjectStatus): string {
  switch (status) {
    case 'In Progress':
      return 'In Progress';
    case 'Awaiting Approval':
      return 'Needs Your Approval';
    case 'Completed':
      return 'Completed';
    case 'On Hold':
      return 'Paused';
  }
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

export function getApprovalLabel(status: ApprovalStatus): string {
  switch (status) {
    case 'Approved':
      return 'Approved';
    case 'Pending Review':
      return 'Waiting for Review';
    case 'Changes Requested':
      return 'Changes Requested';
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

export function getPriorityLabel(priority: PriorityLevel): string {
  switch (priority) {
    case 'Critical':
      return 'Urgent';
    case 'High':
      return 'Important';
    case 'Medium':
      return 'Normal';
    case 'Low':
      return 'Low';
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

export function getRequestTypeLabel(type: RequestType): string {
  switch (type) {
    case 'Bug Report':
      return 'Report a Problem';
    case 'Change Request':
      return 'Request a Change';
    case 'Minor Revision':
      return 'Small Adjustment';
    case 'New Feature':
      return 'New Idea';
    case 'General Question':
      return 'Question';
  }
}

export function getRequestTypeTone(type: RequestType): BadgeTone {
  switch (type) {
    case 'Bug Report':
      return 'red';
    case 'Change Request':
    case 'New Feature':
      return 'cyan';
    case 'Minor Revision':
    case 'General Question':
      return 'neutral';
  }
}

export function getRequestStatusLabel(status: RequestStatus): string {
  switch (status) {
    case 'Submitted':
      return 'Received';
    case 'Under Review':
      return 'Reviewing';
    case 'Scheduled':
      return 'Planned';
    case 'Resolved':
      return 'Done';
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

export function getConversationStatusLabel(status: ConversationStatus): string {
  switch (status) {
    case 'Awaiting Client':
      return 'Waiting for Your Reply';
    case 'Active':
      return 'Active';
    case 'Resolved':
      return 'Completed';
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

export function getCategoryLabel(category: RequirementCategory): string {
  switch (category) {
    case 'Core Feature':
      return 'Core Features';
    case 'Security':
      return 'Account & Security';
    case 'Integration':
      return 'Connected Tools';
    case 'UX / UI':
      return 'Look & Feel';
    case 'Performance':
      return 'Speed & Reliability';
  }
}
