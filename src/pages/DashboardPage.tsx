import { useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FolderKanban,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { NewProjectModal } from '../components/NewProjectModal';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  Badge,
  getProjectStatusLabel,
  getProjectStatusTone,
} from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { usePortal } from '../context/PortalContext';
import { formatRelativeTime, formatShortDate } from '../utils/formatters';

export function DashboardPage() {
  const { user } = useAuth();
  const {
    state,
    unreadInboxCount,
    totalPendingApprovals,
  } = usePortal();
  const navigate = useNavigate();
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  const activeProjects = state.projects.filter(
    (p) => p.status !== 'Completed',
  );
  const awaitingApprovalProjects = state.projects.filter(
    (p) =>
      p.status === 'Awaiting Approval' ||
      p.requirements.some((r) => r.status === 'Pending Review') ||
      p.deliverables.some((d) => d.status === 'Pending Review'),
  );

  const upcomingDates = state.projects
    .flatMap((project) =>
      project.milestones
        .filter((ms) => ms.status !== 'Completed')
        .map((ms) => ({
          ...ms,
          projectId: project.id,
          projectName: project.name,
        })),
    )
    .sort(
      (a, b) =>
        new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime(),
    )
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* 1. Friendly Welcome & Quick Contact */}
      <section className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-primary-text)]">
            {user?.company ?? 'Client Home'}
          </span>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            Welcome back, {user?.name?.split(' ')[0] ?? 'Elena'}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {totalPendingApprovals > 0
              ? `We need your approval on ${totalPendingApprovals} item${totalPendingApprovals === 1 ? '' : 's'} so we can keep things moving.`
              : 'Everything is on track. Nothing needs your approval right now.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            icon={
              <MessageSquare className="h-4 w-4 text-[var(--accent-secondary)]" />
            }
            onClick={() => navigate('/inbox')}
          >
            Message Us
            {unreadInboxCount > 0 && (
              <span className="font-mono-num ml-1 rounded bg-[var(--accent-secondary-muted)] px-1.5 py-0.5 text-[11px] text-[var(--accent-secondary)]">
                {unreadInboxCount}
              </span>
            )}
          </Button>
          <Button
            variant="secondary"
            size="md"
            icon={<FolderKanban className="h-4 w-4" />}
            onClick={() => navigate('/projects')}
          >
            View My Projects
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setNewProjectOpen(true)}
          >
            New Project
          </Button>
        </div>
      </section>

      {/* 3 Calm Summary Tiles */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Active Projects
            </span>
            <FolderKanban className="h-4 w-4 text-[var(--accent-secondary)]" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {activeProjects.length}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {state.projects.length} total projects with our agency
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Needs Your Attention
            </span>
            <ClipboardCheck className="h-4 w-4 text-amber-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {totalPendingApprovals}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {totalPendingApprovals > 0
              ? 'Items waiting for your approval'
              : 'All caught up for now'}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Unread Messages
            </span>
            <MessageSquare className="h-4 w-4 text-[var(--accent-primary)]" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {unreadInboxCount}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Direct messages from your Business Analyst
          </p>
        </Card>
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left 8 Columns: Pending Actions + Simple Project Cards */}
        <div className="space-y-6 xl:col-span-8">
          {/* Does the agency need anything from me? */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              We Need Your Approval
            </h2>

            {awaitingApprovalProjects.length === 0 ? (
              <Card className="p-4 flex items-center gap-3 border-[var(--border-accent)]">
                <CheckCircle2 className="h-5 w-5 text-[var(--accent-primary)] shrink-0" />
                <p className="text-sm text-[var(--text-secondary)]">
                  You’re all caught up — nothing needs your approval right now.
                </p>
              </Card>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {awaitingApprovalProjects.map((project) => {
                  const waitingCount =
                    project.requirements.filter(
                      (r) => r.status === 'Pending Review',
                    ).length +
                    project.deliverables.filter(
                      (d) => d.status === 'Pending Review',
                    ).length;

                  return (
                    <Card
                      key={project.id}
                      className="p-4 border-amber-500/30 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                            {project.name}
                          </h3>
                          <Badge
                            label={`${waitingCount} to review`}
                            tone="amber"
                            dot
                          />
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                          {project.nextClientAction}
                        </p>
                      </div>

                      <div className="flex justify-end border-t border-[var(--border-subtle)] pt-3">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            navigate(`/projects/${project.id}/approvals`)
                          }
                        >
                          Review & Approve
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          {/* What is happening with my projects & how much progress has been made? */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Your Active Projects
              </h2>
              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="text-xs font-medium text-[var(--accent-secondary)] hover:underline cursor-pointer"
              >
                See all projects
              </button>
            </div>

            <div className="space-y-3">
              {activeProjects.map((project) => (
                <Card
                  key={project.id}
                  interactive
                  onClick={() => navigate(`/projects/${project.id}/overview`)}
                  className="p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[var(--text-primary)]">
                          {project.name}
                        </h3>
                        <Badge
                          label={getProjectStatusLabel(project.status)}
                          tone={getProjectStatusTone(project.status)}
                          dot
                        />
                      </div>
                      <p className="text-xs text-[var(--text-muted)]">
                        {project.shortDescription}
                      </p>
                    </div>

                    <span className="font-mono-num text-sm font-semibold text-[var(--accent-primary-text)] shrink-0">
                      {project.progress}% complete
                    </span>
                  </div>

                  <div className="mt-3">
                    <ProgressBar
                      value={project.progress}
                      tone={
                        project.status === 'Awaiting Approval'
                          ? 'cyan'
                          : 'green'
                      }
                    />
                  </div>

                  <div className="mt-3 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
                    <span>
                      What we’re working on:{' '}
                      <span className="text-[var(--text-secondary)] font-medium">
                        {project.currentPhase}
                      </span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span>
                        Next date:{' '}
                        <span className="font-mono-num text-[var(--text-secondary)]">
                          {formatShortDate(project.nextMilestoneDate)}
                        </span>
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/projects/${project.id}/conversation`);
                        }}
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                        Chat
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        </div>

        {/* Right 4 Columns: Important Dates, Latest Updates, Direct Contact */}
        <div className="space-y-6 xl:col-span-4">
          {/* Upcoming Important Dates */}
          <Card className="p-5">
            <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
              <CalendarClock className="h-4 w-4 text-[var(--accent-secondary)]" />
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Next Important Dates
              </h2>
            </div>

            <div className="mt-3 divide-y divide-[var(--border-subtle)]">
              {upcomingDates.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    navigate(`/projects/${item.projectId}/progress`)
                  }
                  className="w-full py-3 text-left transition-colors hover:bg-[var(--bg-surface-elevated)] rounded px-1.5 -mx-1.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[var(--accent-secondary)]">
                      {item.projectName}
                    </span>
                    <span className="font-mono-num text-[11px] text-[var(--text-muted)] shrink-0">
                      {formatShortDate(item.targetDate)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          {/* Latest Updates from Us */}
          <Card className="p-5">
            <h2 className="border-b border-[var(--border-subtle)] pb-3 text-sm font-semibold text-[var(--text-primary)]">
              Latest Updates From Us
            </h2>
            <div className="mt-3 space-y-3">
              {state.activities.slice(0, 4).map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() =>
                    navigate(`/projects/${act.projectId}/overview`)
                  }
                  className="w-full text-left flex items-start gap-2.5 rounded p-1.5 -mx-1.5 hover:bg-[var(--bg-surface-elevated)] cursor-pointer"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                        {act.title}
                      </p>
                      <span className="font-mono-num text-[10px] text-[var(--text-subtle)] shrink-0">
                        {formatRelativeTime(act.timestamp)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {act.projectName}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* Direct Contact Card */}
          <Card className="p-5 border-[var(--border-cyan)]">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Need to talk to your team?
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              Send a message or voice note to your Business Analyst anytime.
            </p>
            <Button
              variant="cyan"
              size="sm"
              className="mt-4 w-full"
              icon={<MessageSquare className="h-3.5 w-3.5" />}
              onClick={() => navigate('/inbox')}
            >
              Open Messages
            </Button>
          </Card>
        </div>
      </div>

      <NewProjectModal
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
      />
    </div>
  );
}
