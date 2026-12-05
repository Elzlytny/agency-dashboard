import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileBox,
  ListChecks,
  MessageSquareWarning,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import {
  Badge,
  getApprovalTone,
  getPriorityTone,
} from '../../components/ui/StatusBadge';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspaceProject } from '../../layouts/ProjectWorkspaceLayout';
import { formatShortDate } from '../../utils/formatters';

interface RevisionTarget {
  kind: 'requirement' | 'deliverable';
  id: string;
  label: string;
}

export function ProjectApprovalsTab() {
  const project = useWorkspaceProject();
  const { approveOrRejectRequirement, approveOrRejectDeliverable } =
    usePortal();
  const { showToast } = useToast();

  const [revisionTarget, setRevisionTarget] = useState<RevisionTarget | null>(
    null,
  );
  const [feedbackNote, setFeedbackNote] = useState('');
  const [feedbackError, setFeedbackError] = useState('');

  const pendingRequirements = project.requirements.filter(
    (r) => r.status === 'Pending Review',
  );
  const pendingDeliverables = project.deliverables.filter(
    (d) => d.status === 'Pending Review',
  );

  const reviewedRequirements = project.requirements.filter(
    (r) => r.status !== 'Pending Review',
  );
  const reviewedDeliverables = project.deliverables.filter(
    (d) => d.status !== 'Pending Review',
  );

  const handleApproveRequirement = (id: string, title: string) => {
    approveOrRejectRequirement(project.id, id, 'Approved');
    showToast({
      title: 'Requirement approved',
      description: `${title} has been signed off.`,
      variant: 'success',
    });
  };

  const handleApproveDeliverable = (id: string, name: string) => {
    approveOrRejectDeliverable(project.id, id, 'Approved');
    showToast({
      title: 'Deliverable accepted',
      description: `${name} marked as approved.`,
      variant: 'success',
    });
  };

  const openRevisionModal = (target: RevisionTarget) => {
    setRevisionTarget(target);
    setFeedbackNote('');
    setFeedbackError('');
  };

  const submitRevisionFeedback = () => {
    if (!revisionTarget) return;
    const trimmed = feedbackNote.trim();
    if (trimmed.length < 6) {
      setFeedbackError(
        'Please describe the requested changes (at least 6 characters).',
      );
      return;
    }

    if (revisionTarget.kind === 'requirement') {
      approveOrRejectRequirement(
        project.id,
        revisionTarget.id,
        'Changes Requested',
        trimmed,
      );
    } else {
      approveOrRejectDeliverable(
        project.id,
        revisionTarget.id,
        'Changes Requested',
        trimmed,
      );
    }

    showToast({
      title: 'Revision requested',
      description: `Feedback recorded for ${revisionTarget.label}.`,
      variant: 'warning',
    });
    setRevisionTarget(null);
    setFeedbackNote('');
  };

  const totalPending = pendingRequirements.length + pendingDeliverables.length;

  return (
    <div className="space-y-6">
      {totalPending === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-5 w-5 text-[var(--accent-primary)]" />}
          title="All pending approvals cleared"
          description="There are no requirements or deliverables currently waiting for your sign-off in this project."
        />
      ) : (
        <div className="space-y-6">
          {/* Pending Requirements */}
          {pendingRequirements.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Requirements Awaiting Approval ({pendingRequirements.length})
                </h2>
              </div>

              <div className="space-y-3">
                {pendingRequirements.map((req) => (
                  <Card
                    key={req.id}
                    className="p-5 border-amber-500/30 bg-[var(--bg-surface-elevated)]"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-num text-xs font-semibold text-[var(--accent-secondary)]">
                            {req.code}
                          </span>
                          <Badge label={req.category} tone="neutral" />
                          <Badge
                            label={req.priority}
                            tone={getPriorityTone(req.priority)}
                          />
                          <Badge label={req.status} tone="amber" dot />
                        </div>
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                          {req.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                          {req.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Button
                          variant="danger"
                          size="sm"
                          icon={<MessageSquareWarning className="h-3.5 w-3.5" />}
                          onClick={() =>
                            openRevisionModal({
                              kind: 'requirement',
                              id: req.id,
                              label: `${req.code} — ${req.title}`,
                            })
                          }
                        >
                          Request Changes
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          icon={<Check className="h-3.5 w-3.5" />}
                          onClick={() =>
                            handleApproveRequirement(
                              req.id,
                              `${req.code} (${req.title})`,
                            )
                          }
                        >
                          Approve
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Pending Deliverables */}
          {pendingDeliverables.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <FileBox className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Deliverables Awaiting Review ({pendingDeliverables.length})
                </h2>
              </div>

              <div className="space-y-3">
                {pendingDeliverables.map((del) => (
                  <Card
                    key={del.id}
                    className="p-5 border-amber-500/30 bg-[var(--bg-surface-elevated)]"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge label={del.type} tone="cyan" />
                          <span className="font-mono-num text-xs font-semibold text-[var(--text-secondary)]">
                            {del.version}
                          </span>
                          <Badge label={del.status} tone="amber" dot />
                        </div>
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                          {del.name}
                        </h3>
                        <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                          {del.summary}
                        </p>
                        <p className="font-mono-num text-[11px] text-[var(--text-subtle)]">
                          {del.fileName} • {del.fileSize} • Submitted{' '}
                          {formatShortDate(del.submittedAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Button
                          variant="danger"
                          size="sm"
                          icon={<MessageSquareWarning className="h-3.5 w-3.5" />}
                          onClick={() =>
                            openRevisionModal({
                              kind: 'deliverable',
                              id: del.id,
                              label: `${del.name} (${del.version})`,
                            })
                          }
                        >
                          Request Changes
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          icon={<Check className="h-3.5 w-3.5" />}
                          onClick={() =>
                            handleApproveDeliverable(
                              del.id,
                              `${del.name} (${del.version})`,
                            )
                          }
                        >
                          Approve
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Decision History */}
      {(reviewedRequirements.length > 0 || reviewedDeliverables.length > 0) && (
        <section className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Reviewed History
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {reviewedRequirements.map((req) => (
              <Card key={req.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono-num text-[11px] text-[var(--accent-secondary)]">
                      {req.code} • Requirement
                    </span>
                    <p className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                      {req.title}
                    </p>
                  </div>
                  <Badge
                    label={req.status}
                    tone={getApprovalTone(req.status)}
                    dot
                  />
                </div>
                {req.feedbackNote && (
                  <p className="mt-2 text-[11px] text-[var(--status-danger)]">
                    Note: {req.feedbackNote}
                  </p>
                )}
              </Card>
            ))}

            {reviewedDeliverables.map((del) => (
              <Card key={del.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono-num text-[11px] text-[var(--accent-secondary)]">
                      {del.version} • {del.type}
                    </span>
                    <p className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                      {del.name}
                    </p>
                  </div>
                  <Badge
                    label={del.status}
                    tone={getApprovalTone(del.status)}
                    dot
                  />
                </div>
                {del.feedbackNote && (
                  <p className="mt-2 text-[11px] text-[var(--status-danger)]">
                    Note: {del.feedbackNote}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Request Changes Modal */}
      <Modal
        open={Boolean(revisionTarget)}
        onClose={() => setRevisionTarget(null)}
        title="Request Changes"
        description={
          revisionTarget
            ? `Provide revision instructions for ${revisionTarget.label}.`
            : undefined
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setRevisionTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={submitRevisionFeedback}>
              Submit Change Notes
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {feedbackError && (
            <div className="rounded-[var(--radius-md)] border border-[var(--border-danger)] bg-[var(--status-danger-muted)] px-3 py-2 text-xs text-[var(--status-danger)]">
              {feedbackError}
            </div>
          )}
          <div>
            <label
              htmlFor="revision-feedback"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Requested Adjustments
            </label>
            <textarea
              id="revision-feedback"
              rows={4}
              value={feedbackNote}
              onChange={(e) => setFeedbackNote(e.target.value)}
              placeholder="Explain what should be adjusted before sign-off…"
              className="w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
