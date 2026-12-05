import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Badge, getProjectStatusTone } from '../../components/ui/StatusBadge';
import { useWorkspaceProject } from '../../layouts/ProjectWorkspaceLayout';
import { formatRelativeTime, formatShortDate } from '../../utils/formatters';

export function ProjectOverviewTab() {
  const project = useWorkspaceProject();
  const navigate = useNavigate();

  const approvedRequirements = project.requirements.filter(
    (r) => r.status === 'Approved',
  ).length;
  const pendingRequirements = project.requirements.filter(
    (r) => r.status === 'Pending Review',
  ).length;
  const pendingDeliverables = project.deliverables.filter(
    (d) => d.status === 'Pending Review',
  ).length;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left 8 Columns */}
      <div className="space-y-6 lg:col-span-8">
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Project Summary
            </h2>
            <Badge
              label={project.status}
              tone={getProjectStatusTone(project.status)}
              dot
            />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {project.fullSummary}
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5">
              <span className="text-[11px] text-[var(--text-muted)]">
                Requirements Signed Off
              </span>
              <p className="font-mono-num mt-1 text-lg font-semibold text-[var(--text-primary)]">
                {approvedRequirements}/{project.requirements.length}
              </p>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5">
              <span className="text-[11px] text-[var(--text-muted)]">
                Awaiting Your Review
              </span>
              <p className="font-mono-num mt-1 text-lg font-semibold text-amber-300">
                {pendingRequirements + pendingDeliverables}
              </p>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5">
              <span className="text-[11px] text-[var(--text-muted)]">
                Target Completion
              </span>
              <p className="font-mono-num mt-1 text-sm font-semibold text-[var(--text-primary)]">
                {formatShortDate(project.targetCompletionDate)}
              </p>
            </div>
          </div>
        </Card>

        {/* Active Sprint */}
        <Card className="p-5">
          <div className="flex flex-col gap-2 border-b border-[var(--border-subtle)] pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[var(--accent-secondary)]" />
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                {project.activeSprint.name}
              </h2>
            </div>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              {formatShortDate(project.activeSprint.startDate)} –{' '}
              {formatShortDate(project.activeSprint.endDate)}
            </span>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
            {project.activeSprint.goal}
          </p>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">
                Sprint Completion ({project.activeSprint.completedItems} of{' '}
                {project.activeSprint.totalItems} planned items)
              </span>
              <span className="font-mono-num font-semibold text-[var(--accent-primary-text)]">
                {project.activeSprint.progress}%
              </span>
            </div>
            <ProgressBar value={project.activeSprint.progress} tone="green" />
          </div>
        </Card>

        {/* Recent Updates */}
        <Card className="p-5">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Recent Agency Updates
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/projects/${project.id}/progress`)}
            >
              View Timeline
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="mt-3 space-y-3">
            {project.updates.map((upd) => (
              <div
                key={upd.id}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {upd.title}
                  </span>
                  <span className="font-mono-num text-[11px] text-[var(--text-subtle)] shrink-0">
                    {formatRelativeTime(upd.timestamp)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {upd.summary}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Right 4 Columns */}
      <div className="space-y-6 lg:col-span-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
            <CalendarClock className="h-4 w-4 text-[var(--accent-secondary)]" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Upcoming Milestone
            </h2>
          </div>
          <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
            {project.nextMilestone}
          </p>
          <p className="font-mono-num mt-1 text-xs text-[var(--accent-secondary)]">
            Target: {formatShortDate(project.nextMilestoneDate)}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 w-full"
            onClick={() => navigate(`/projects/${project.id}/progress`)}
          >
            Inspect Milestone Roadmap
          </Button>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
            <ClipboardCheck className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Quick Actions
            </h2>
          </div>
          <div className="mt-3 space-y-2">
            <Button
              variant="secondary"
              size="sm"
              className="w-full justify-between"
              onClick={() => navigate(`/projects/${project.id}/approvals`)}
            >
              <span>Review Pending Approvals</span>
              <span className="font-mono-num text-xs text-amber-300">
                {pendingRequirements + pendingDeliverables}
              </span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="w-full justify-between"
              onClick={() => navigate(`/projects/${project.id}/deliverables`)}
            >
              <span>Browse Deliverables</span>
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                {project.deliverables.length}
              </span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="w-full justify-between"
              onClick={() => navigate(`/projects/${project.id}/requests`)}
            >
              <span>Submit Bug or Change Request</span>
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
            </Button>
          </div>
        </Card>

        <Card className="p-5 border-[var(--border-accent)] bg-[var(--bg-surface)]">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Single Agency Contact
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Need scope clarification? Message your assigned Business Analyst
                directly in Agency Conversation.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
