import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MessageSquareWarning,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import {
  Badge,
  getApprovalLabel,
  getApprovalTone,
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
  const [showHistory, setShowHistory] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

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

  const handleApproveRequirement = async (id: string, title: string) => {
    setBusyId(id);
    try {
      await approveOrRejectRequirement(project.id, id, 'Approved');
      showToast({
        title: 'Approved',
        description: `You approved "${title}".`,
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Action failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveDeliverable = async (id: string, name: string) => {
    setBusyId(id);
    try {
      await approveOrRejectDeliverable(project.id, id, 'Approved');
      showToast({
        title: 'Approved',
        description: `You approved "${name}".`,
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Action failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const openRevisionModal = (target: RevisionTarget) => {
    setRevisionTarget(target);
    setFeedbackNote('');
    setFeedbackError('');
  };

  const submitRevisionFeedback = async () => {
    if (!revisionTarget) return;
    const trimmed = feedbackNote.trim();
    if (trimmed.length < 6) {
      setFeedbackError(
        'Please tell us briefly what you would like changed.',
      );
      return;
    }

    setBusyId(revisionTarget.id);
    try {
      if (revisionTarget.kind === 'requirement') {
        await approveOrRejectRequirement(
          project.id,
          revisionTarget.id,
          'Changes Requested',
          trimmed,
        );
      } else {
        await approveOrRejectDeliverable(
          project.id,
          revisionTarget.id,
          'Changes Requested',
          trimmed,
        );
      }

      showToast({
        title: 'Change request sent',
        description: `We received your feedback for ${revisionTarget.label}.`,
        variant: 'warning',
      });
      setRevisionTarget(null);
      setFeedbackNote('');
    } catch (err) {
      setFeedbackError(
        err instanceof Error ? err.message : 'Unable to send feedback.',
      );
    } finally {
      setBusyId(null);
    }
  };

  const totalPending = pendingRequirements.length + pendingDeliverables.length;
  const totalHistory =
    reviewedRequirements.length + reviewedDeliverables.length;

  return (
    <div className="space-y-6">
      {totalPending === 0 ? (
        <EmptyState
          icon={
            <CheckCircle2 className="h-5 w-5 text-[var(--accent-primary)]" />
          }
          title="Everything is approved"
          description="You’re all caught up — nothing is waiting for your review right now."
        />
      ) : (
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Please Review & Approve ({totalPending})
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Let us know if these items look good to move forward, or tell us
              if you’d like changes.
            </p>
          </div>

          {/* Pending Files / Previews */}
          {pendingDeliverables.map((del) => (
            <Card
              key={del.id}
              className="p-5 border-amber-500/30 bg-[var(--bg-surface-elevated)]"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge label="Please review this version" tone="amber" dot />
                    <span className="font-mono-num text-xs text-[var(--accent-secondary)]">
                      {del.version}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {del.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    {del.summary}
                  </p>
                  <p className="font-mono-num text-[11px] text-[var(--text-subtle)]">
                    Shared {formatShortDate(del.submittedAt)} • Do you approve
                    this version?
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
                        label: del.name,
                      })
                    }
                  >
                    Request Changes
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    loading={busyId === del.id}
                    icon={<Check className="h-3.5 w-3.5" />}
                    onClick={() => void handleApproveDeliverable(del.id, del.name)}
                  >
                    Approve
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {/* Pending Plan Items */}
          {pendingRequirements.map((req) => (
            <Card
              key={req.id}
              className="p-5 border-amber-500/30 bg-[var(--bg-surface-elevated)]"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge label="Please review this plan" tone="amber" dot />
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {req.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    {req.description}
                  </p>
                  <p className="text-[11px] text-[var(--text-subtle)]">
                    Would you like us to build this as described, or make
                    changes?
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
                        label: req.title,
                      })
                    }
                  >
                    Request Changes
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    loading={busyId === req.id}
                    icon={<Check className="h-3.5 w-3.5" />}
                    onClick={() => void handleApproveRequirement(req.id, req.title)}
                  >
                    Approve
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Progressive Disclosure for Earlier Decisions */}
      {totalHistory > 0 && (
        <Card className="p-4">
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="flex w-full items-center justify-between text-left cursor-pointer"
          >
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Earlier Decisions ({totalHistory})
            </span>
            {showHistory ? (
              <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
            )}
          </button>

          {showHistory && (
            <div className="mt-4 grid gap-3 border-t border-[var(--border-subtle)] pt-4 md:grid-cols-2">
              {reviewedDeliverables.map((del) => (
                <div
                  key={del.id}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {del.name}
                      </p>
                      <p className="font-mono-num text-[11px] text-[var(--text-subtle)]">
                        {del.version}
                      </p>
                    </div>
                    <Badge
                      label={getApprovalLabel(del.status)}
                      tone={getApprovalTone(del.status)}
                      dot
                    />
                  </div>
                  {del.feedbackNote && (
                    <p className="mt-2 text-[11px] text-[var(--status-danger)]">
                      Your note: {del.feedbackNote}
                    </p>
                  )}
                </div>
              ))}

              {reviewedRequirements.map((req) => (
                <div
                  key={req.id}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {req.title}
                    </p>
                    <Badge
                      label={getApprovalLabel(req.status)}
                      tone={getApprovalTone(req.status)}
                      dot
                    />
                  </div>
                  {req.feedbackNote && (
                    <p className="mt-2 text-[11px] text-[var(--status-danger)]">
                      Your note: {req.feedbackNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Request Changes Modal */}
      <Modal
        open={Boolean(revisionTarget)}
        onClose={() => setRevisionTarget(null)}
        title="Would you like us to make changes?"
        description={
          revisionTarget
            ? `Tell us what you'd like adjusted for "${revisionTarget.label}".`
            : undefined
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setRevisionTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={submitRevisionFeedback}>
              Send Feedback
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
              What should we change?
            </label>
            <textarea
              id="revision-feedback"
              rows={4}
              value={feedbackNote}
              onChange={(e) => setFeedbackNote(e.target.value)}
              placeholder="Write in your own words what you'd like updated…"
              className="w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
