import { Download, FileBox, FileCode2, FileText, PackageCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge, getApprovalTone } from '../../components/ui/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { useWorkspaceProject } from '../../layouts/ProjectWorkspaceLayout';
import type { DeliverableType } from '../../types/domain';
import { downloadMockDeliverable } from '../../utils/download';
import { formatShortDate } from '../../utils/formatters';

function getDeliverableIcon(type: DeliverableType) {
  switch (type) {
    case 'Architecture Spec':
    case 'API Documentation':
    case 'QA Verification Report':
      return <FileText className="h-4 w-4 text-[var(--accent-secondary)]" />;
    case 'Staging Build':
    case 'Release Bundle':
      return <PackageCheck className="h-4 w-4 text-[var(--accent-primary)]" />;
    default:
      return <FileCode2 className="h-4 w-4 text-[var(--accent-secondary)]" />;
  }
}

export function ProjectDeliverablesTab() {
  const project = useWorkspaceProject();
  const { showToast } = useToast();
  const navigate = useNavigate();

  if (project.deliverables.length === 0) {
    return (
      <EmptyState
        icon={<FileBox className="h-5 w-5" />}
        title="No deliverables published yet"
        description="Submitted builds, architecture specs, and QA reports will appear here as sprint milestones are completed."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Submitted Deliverables ({project.deliverables.length})
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Download packaged specifications, builds, and QA artifacts.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {project.deliverables.map((del) => (
          <Card key={del.id} className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-base)]">
                  {getDeliverableIcon(del.type)}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {del.name}
                    </h3>
                    <span className="font-mono-num rounded bg-[var(--bg-base)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent-secondary)] border border-[var(--border-subtle)]">
                      {del.version}
                    </span>
                    <Badge
                      label={del.status}
                      tone={getApprovalTone(del.status)}
                      dot
                    />
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {del.summary}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 font-mono-num text-[11px] text-[var(--text-subtle)]">
                    <span>{del.fileName}</span>
                    <span>•</span>
                    <span>{del.type}</span>
                    <span>•</span>
                    <span>{del.fileSize}</span>
                    <span>•</span>
                    <span>Submitted {formatShortDate(del.submittedAt)}</span>
                  </div>
                  {del.feedbackNote && (
                    <p className="pt-1 text-xs text-[var(--status-danger)]">
                      Revision note: {del.feedbackNote}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {del.status === 'Pending Review' && (
                  <Button
                    variant="cyan"
                    size="sm"
                    onClick={() =>
                      navigate(`/projects/${project.id}/approvals`)
                    }
                  >
                    Review in Approvals
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Download className="h-3.5 w-3.5" />}
                  onClick={() => {
                    downloadMockDeliverable(del, project.name);
                    showToast({
                      title: 'Simulated download started',
                      description: `Downloaded package summary for ${del.fileName}.`,
                      variant: 'info',
                    });
                  }}
                >
                  Download
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
