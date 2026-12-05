import { useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileBox,
  MessageSquare,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import {
  Badge,
  getApprovalLabel,
  getApprovalTone,
  getCategoryLabel,
} from '../../components/ui/StatusBadge';
import { useWorkspaceProject } from '../../layouts/ProjectWorkspaceLayout';
import type { RequirementCategory } from '../../types/domain';
import { formatShortDate } from '../../utils/formatters';

export function ProjectOverviewTab() {
  const project = useWorkspaceProject();
  const navigate = useNavigate();
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [showAllExpectations, setShowAllExpectations] = useState(false);

  const pendingApprovals =
    project.requirements.filter((r) => r.status === 'Pending Review').length +
    project.deliverables.filter((d) => d.status === 'Pending Review').length;

  const completedStages = project.milestones.filter(
    (m) => m.status === 'Completed',
  );
  const upcomingStage =
    project.milestones.find((m) => m.status === 'In Progress') ??
    project.milestones.find((m) => m.status === 'Upcoming');

  const groupedExpectations = project.requirements.reduce<
    Record<RequirementCategory, typeof project.requirements>
  >(
    (acc, req) => {
      acc[req.category].push(req);
      return acc;
    },
    {
      'Core Feature': [],
      Security: [],
      Integration: [],
      'UX / UI': [],
      Performance: [],
    },
  );

  const activeCategories = (
    Object.keys(groupedExpectations) as RequirementCategory[]
  ).filter((cat) => groupedExpectations[cat].length > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left 8 Columns */}
      <div className="space-y-6 lg:col-span-8">
        {/* Summary & What We're Working On */}
        <Card className="p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              About This Project
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {project.fullSummary}
            </p>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--accent-secondary)]">
                What We’re Working On Now
              </span>
              <span className="font-mono-num text-xs font-semibold text-[var(--accent-primary-text)]">
                {project.activeSprint.progress}% done
              </span>
            </div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {project.activeSprint.name.replace('Current Focus — ', '')}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {project.activeSprint.goal}
            </p>
            <ProgressBar value={project.activeSprint.progress} tone="green" />
          </div>
        </Card>

        {/* Completed vs Coming Next */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
              <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)]" />
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                What’s Completed
              </h2>
            </div>
            {completedStages.length === 0 ? (
              <p className="mt-3 text-xs text-[var(--text-muted)]">
                We are currently working on your first major stage.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {completedStages.map((stage) => (
                  <li key={stage.id} className="text-xs">
                    <p className="font-medium text-[var(--text-primary)]">
                      {stage.title}
                    </p>
                    <p className="mt-0.5 text-[var(--text-muted)]">
                      {stage.summary}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
              <Clock className="h-4 w-4 text-[var(--accent-secondary)]" />
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                What’s Coming Next
              </h2>
            </div>
            {upcomingStage ? (
              <div className="mt-3 space-y-2">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {upcomingStage.title}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {upcomingStage.summary}
                </p>
                <p className="font-mono-num text-xs text-[var(--accent-secondary)]">
                  Planned for {formatShortDate(upcomingStage.targetDate)}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-xs text-[var(--text-muted)]">
                All planned stages are finished.
              </p>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 px-0 text-[var(--accent-secondary)]"
              onClick={() => navigate(`/projects/${project.id}/progress`)}
            >
              See all updates
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Card>
        </div>

        {/* Progressive Disclosure: What We're Building For You */}
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                What We’re Building For You
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                A simple summary of what’s included in your project. Click any
                item to read more.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllExpectations((v) => !v)}
              className="text-xs font-medium text-[var(--accent-secondary)] hover:underline cursor-pointer"
            >
              {showAllExpectations ? 'Show less' : 'See full summary'}
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {(showAllExpectations
              ? activeCategories
              : activeCategories.slice(0, 2)
            ).map((category) => (
              <div key={category} className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {getCategoryLabel(category)}
                </h3>
                <div className="space-y-2">
                  {groupedExpectations[category].map((item) => {
                    const isExpanded = expandedItemId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)]"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedItemId(isExpanded ? null : item.id)
                          }
                          className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left cursor-pointer hover:bg-[var(--bg-surface-elevated)]"
                        >
                          <span className="text-xs font-medium text-[var(--text-primary)]">
                            {item.title}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge
                              label={getApprovalLabel(item.status)}
                              tone={getApprovalTone(item.status)}
                            />
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                            )}
                          </div>
                        </button>
                        {isExpanded && (
                          <div className="border-t border-[var(--border-subtle)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
                            {item.description}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Right 4 Columns */}
      <div className="space-y-5 lg:col-span-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
            <CalendarClock className="h-4 w-4 text-[var(--accent-secondary)]" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Next Important Date
            </h2>
          </div>
          <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
            {project.nextMilestone}
          </p>
          <p className="font-mono-num mt-1 text-xs text-[var(--accent-secondary)]">
            {formatShortDate(project.nextMilestoneDate)}
          </p>
        </Card>

        <Card className="p-5">
          <h2 className="border-b border-[var(--border-subtle)] pb-3 text-sm font-semibold text-[var(--text-primary)]">
            Do You Need To Do Anything?
          </h2>
          {pendingApprovals > 0 ? (
            <div className="mt-3 space-y-3">
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Yes — we have{' '}
                <span className="font-semibold text-amber-300">
                  {pendingApprovals} item{pendingApprovals === 1 ? '' : 's'}
                </span>{' '}
                waiting for your review.
              </p>
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                onClick={() => navigate(`/projects/${project.id}/approvals`)}
              >
                Review & Approve
              </Button>
            </div>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
              No action needed right now. We’ll notify you as soon as the next
              preview is ready.
            </p>
          )}
        </Card>

        <Card className="p-5 space-y-2.5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Quick Links
          </h2>
          <Button
            variant="secondary"
            size="sm"
            className="w-full justify-between"
            onClick={() => navigate(`/projects/${project.id}/deliverables`)}
          >
            <span className="flex items-center gap-2">
              <FileBox className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
              View Files & Results
            </span>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              {project.deliverables.length}
            </span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="w-full justify-between"
            onClick={() => navigate(`/projects/${project.id}/conversation`)}
          >
            <span className="flex items-center gap-2">
              <MessageSquare className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Message Your Analyst
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          </Button>
        </Card>
      </div>
    </div>
  );
}
