import {
  AlertCircle,
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FolderKanban,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  Badge,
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
    unreadNotificationCount,
    totalPendingApprovals,
    markNotificationRead,
  } = usePortal();
  const navigate = useNavigate();

  const activeProjects = state.projects.filter(
    (p) => p.status !== 'Completed',
  );
  const awaitingApprovalProjects = state.projects.filter(
    (p) =>
      p.status === 'Awaiting Approval' ||
      p.requirements.some((r) => r.status === 'Pending Review') ||
      p.deliverables.some((d) => d.status === 'Pending Review'),
  );

  const avgProgress = Math.round(
    state.projects.reduce((acc, p) => acc + p.progress, 0) /
      Math.max(1, state.projects.length),
  );

  const upcomingMilestones = state.projects
    .flatMap((project) =>
      project.milestones
        .filter((ms) => ms.status !== 'Completed')
        .map((ms) => ({
          ...ms,
          projectId: project.id,
          projectName: project.name,
          projectCode: project.code,
        })),
    )
    .sort(
      (a, b) =>
        new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime(),
    )
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-primary-text)]">
            {user?.company ?? 'Client Workspace'} • Delivery Overview
          </span>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            Welcome back, {user?.name?.split(' ')[0] ?? 'Elena'}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {totalPendingApprovals > 0
              ? `You have ${totalPendingApprovals} item${totalPendingApprovals === 1 ? '' : 's'} awaiting sign-off across ${awaitingApprovalProjects.length} project${awaitingApprovalProjects.length === 1 ? '' : 's'}.`
              : 'All requirements and deliverables are currently up to date.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            icon={<MessageSquare className="h-4 w-4 text-[var(--accent-secondary)]" />}
            onClick={() => navigate('/inbox')}
          >
            Agency Inbox
            {unreadInboxCount > 0 && (
              <span className="font-mono-num ml-1 rounded bg-[var(--accent-secondary-muted)] px-1.5 py-0.5 text-[11px] text-[var(--accent-secondary)]">
                {unreadInboxCount}
              </span>
            )}
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={<FolderKanban className="h-4 w-4" />}
            onClick={() => navigate('/projects')}
          >
            My Projects
          </Button>
        </div>
      </section>

      {/* Top KPI Row */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Active Projects
            </span>
            <FolderKanban className="h-4 w-4 text-[var(--accent-secondary)]" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {activeProjects.length}
            <span className="ml-1.5 text-xs font-normal text-[var(--text-subtle)]">
              / {state.projects.length} total
            </span>
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Across engineering & UAT phases
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Awaiting Approval
            </span>
            <ClipboardCheck className="h-4 w-4 text-amber-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {totalPendingApprovals}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Requirements & deliverables pending
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Portfolio Completion
            </span>
            <TrendingUp className="h-4 w-4 text-[var(--accent-primary)]" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {avgProgress}%
          </p>
          <div className="mt-2">
            <ProgressBar value={avgProgress} tone="green" size="sm" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Unread Messages
            </span>
            <MessageSquare className="h-4 w-4 text-[var(--accent-secondary)]" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {unreadInboxCount}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {unreadNotificationCount} unread agency notifications
          </p>
        </Card>
      </section>

      {/* Main Content Two-Column Grid */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left 8 Columns */}
        <div className="space-y-6 xl:col-span-8">
          {/* Projects Awaiting Approval */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Awaiting Your Approval
              </h2>
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                {awaitingApprovalProjects.length} project
                {awaitingApprovalProjects.length === 1 ? '' : 's'}
              </span>
            </div>

            {awaitingApprovalProjects.length === 0 ? (
              <Card className="p-5 flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-[var(--accent-primary)] shrink-0" />
                <p className="text-sm text-[var(--text-muted)]">
                  No pending approvals right now. Your agency teams are
                  proceeding smoothly.
                </p>
              </Card>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {awaitingApprovalProjects.map((project) => {
                  const reqPending = project.requirements.filter(
                    (r) => r.status === 'Pending Review',
                  ).length;
                  const delPending = project.deliverables.filter(
                    (d) => d.status === 'Pending Review',
                  ).length;

                  return (
                    <Card
                      key={project.id}
                      className="p-4 border-[var(--border-default)] flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-num text-[11px] font-semibold text-[var(--accent-secondary)]">
                            {project.code}
                          </span>
                          <Badge
                            label={`${reqPending + delPending} Pending`}
                            tone="amber"
                            dot
                          />
                        </div>
                        <h3 className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                          {project.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                          {project.nextClientAction}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                        <span className="text-[11px] text-[var(--text-subtle)]">
                          {reqPending} req • {delPending} deliverable
                          {delPending === 1 ? '' : 's'}
                        </span>
                        <Button
                          variant="cyan"
                          size="sm"
                          onClick={() =>
                            navigate(`/projects/${project.id}/approvals`)
                          }
                        >
                          Review Now
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          {/* Active Projects */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Active Projects
              </h2>
              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="text-xs font-medium text-[var(--accent-secondary)] hover:underline cursor-pointer"
              >
                View all projects
              </button>
            </div>

            <div className="space-y-3">
              {activeProjects.map((project) => (
                <Card
                  key={project.id}
                  interactive
                  onClick={() => navigate(`/projects/${project.id}/overview`)}
                  className="p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num text-xs font-semibold text-[var(--accent-secondary)]">
                          {project.code}
                        </span>
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                          {project.name}
                        </h3>
                        <Badge
                          label={project.status}
                          tone={getProjectStatusTone(project.status)}
                          dot
                        />
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        {project.currentPhase} • Next milestone:{' '}
                        <span className="text-[var(--text-secondary)]">
                          {project.nextMilestone}
                        </span>{' '}
                        ({formatShortDate(project.nextMilestoneDate)})
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="w-32">
                        <ProgressBar
                          value={project.progress}
                          tone={
                            project.status === 'Awaiting Approval'
                              ? 'cyan'
                              : 'green'
                          }
                          showLabel
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/projects/${project.id}/conversation`);
                        }}
                        title="Open Agency Conversation"
                      >
                        <MessageSquare className="h-4 w-4 text-[var(--accent-secondary)]" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Overall Project Progress Visualization */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Overall Delivery Progress
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Milestone & sprint completion across your active and completed
                  engagements
                </p>
              </div>
              <span className="font-mono-num text-xs text-[var(--accent-primary-text)]">
                Avg {avgProgress}% complete
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {state.projects.map((project) => {
                const completedMilestones = project.milestones.filter(
                  (m) => m.status === 'Completed',
                ).length;
                return (
                  <div key={project.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono-num text-[var(--text-subtle)]">
                          {project.code}
                        </span>
                        <span className="truncate font-medium text-[var(--text-primary)]">
                          {project.name}
                        </span>
                      </div>
                      <span className="font-mono-num text-[var(--text-muted)] shrink-0">
                        {completedMilestones}/{project.milestones.length}{' '}
                        milestones • {project.progress}%
                      </span>
                    </div>
                    <ProgressBar
                      value={project.progress}
                      tone={project.progress === 100 ? 'green' : 'cyan'}
                      size="md"
                    />
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right 4 Columns */}
        <div className="space-y-6 xl:col-span-4">
          {/* Upcoming Milestones */}
          <Card className="p-5">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-[var(--accent-secondary)]" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Upcoming Milestones
                </h2>
              </div>
            </div>

            <div className="mt-3 divide-y divide-[var(--border-subtle)]">
              {upcomingMilestones.map((ms) => (
                <button
                  key={ms.id}
                  type="button"
                  onClick={() => navigate(`/projects/${ms.projectId}/progress`)}
                  className="w-full py-3 text-left transition-colors hover:bg-[var(--bg-surface-elevated)] rounded px-1.5 -mx-1.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-[11px] font-medium text-[var(--accent-secondary)]">
                      {ms.projectCode}
                    </span>
                    <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                      {formatShortDate(ms.targetDate)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                    {ms.title}
                  </p>
                  <div className="mt-2">
                    <ProgressBar
                      value={ms.completionPercent}
                      tone="green"
                      size="sm"
                      showLabel
                    />
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* Recent Agency Notifications */}
          <Card className="p-5">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[var(--accent-primary)]" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Agency Notifications
                </h2>
              </div>
              {unreadNotificationCount > 0 && (
                <Badge label={`${unreadNotificationCount} New`} tone="green" />
              )}
            </div>

            <div className="mt-3 space-y-2.5">
              {state.notifications.slice(0, 4).map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(notif.id);
                    navigate(notif.targetRoute);
                  }}
                  className={`w-full rounded-[var(--radius-md)] border p-3 text-left transition-colors hover:border-[var(--border-default)] cursor-pointer ${
                    notif.read
                      ? 'border-[var(--border-subtle)] bg-[var(--bg-base)] opacity-75'
                      : 'border-[var(--border-cyan)] bg-[var(--bg-surface-elevated)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      {notif.severity === 'alert' && (
                        <AlertCircle className="h-3.5 w-3.5 text-[var(--status-danger)] shrink-0" />
                      )}
                      {notif.title}
                    </span>
                    <span className="font-mono-num text-[10px] text-[var(--text-subtle)] shrink-0">
                      {formatRelativeTime(notif.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                    {notif.description}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          {/* Recent Activity */}
          <Card className="p-5">
            <h2 className="border-b border-[var(--border-subtle)] pb-3 text-sm font-semibold text-[var(--text-primary)]">
              Recent Activity
            </h2>
            <div className="mt-3 space-y-3">
              {state.activities.slice(0, 5).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)] shrink-0" />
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
                      {act.projectName} — {act.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
