import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  ClipboardCheck,
  FileBox,
  LayoutDashboard,
  MessageSquare,
  MessageSquarePlus,
  Sparkles,
} from 'lucide-react';
import {
  NavLink,
  Outlet,
  useNavigate,
  useOutletContext,
  useParams,
} from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  Badge,
  getProjectStatusLabel,
  getProjectStatusTone,
} from '../components/ui/StatusBadge';
import { usePortal } from '../context/PortalContext';
import type { Project } from '../types/domain';

export function useWorkspaceProject(): Project {
  return useOutletContext<Project>();
}

export function ProjectWorkspaceLayout() {
  const { projectId } = useParams();
  const { getProjectById, getConversationByProjectId } = usePortal();
  const navigate = useNavigate();

  const project = getProjectById(projectId);
  const conversation = getConversationByProjectId(projectId);

  if (!project) {
    return (
      <EmptyState
        icon={<AlertTriangle className="h-5 w-5 text-[var(--status-danger)]" />}
        title="Project not found"
        description="We couldn't find that project in your account."
        action={
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/projects')}
          >
            Back to My Projects
          </Button>
        }
      />
    );
  }

  const pendingApprovals =
    project.requirements.filter((r) => r.status === 'Pending Review').length +
    project.deliverables.filter((d) => d.status === 'Pending Review').length;

  const tabs = [
    {
      label: 'Overview',
      to: `/projects/${project.id}/overview`,
      icon: <LayoutDashboard className="h-3.5 w-3.5" />,
    },
    {
      label: 'Project Updates',
      to: `/projects/${project.id}/progress`,
      icon: <Sparkles className="h-3.5 w-3.5" />,
    },
    {
      label: 'Files & Results',
      to: `/projects/${project.id}/deliverables`,
      icon: <FileBox className="h-3.5 w-3.5" />,
      count: project.deliverables.length,
    },
    {
      label: 'Requests',
      to: `/projects/${project.id}/requests`,
      icon: <MessageSquarePlus className="h-3.5 w-3.5" />,
      count: project.requests.length > 0 ? project.requests.length : undefined,
    },
    ...(pendingApprovals > 0
      ? [
          {
            label: 'Needs Your Approval',
            to: `/projects/${project.id}/approvals`,
            icon: <ClipboardCheck className="h-3.5 w-3.5" />,
            count: pendingApprovals,
            highlight: true,
          },
        ]
      : []),
    {
      label: 'Messages',
      to: `/projects/${project.id}/conversation`,
      icon: <MessageSquare className="h-3.5 w-3.5" />,
      count:
        conversation && conversation.unreadCount > 0
          ? conversation.unreadCount
          : undefined,
      highlight: Boolean(conversation && conversation.unreadCount > 0),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Breadcrumb Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Projects
        </button>

        <Button
          variant="cyan"
          size="sm"
          icon={<MessageSquare className="h-3.5 w-3.5" />}
          onClick={() => navigate(`/projects/${project.id}/conversation`)}
        >
          Message Your Team
        </Button>
      </div>

      {/* Project Header */}
      <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                label={getProjectStatusLabel(project.status)}
                tone={getProjectStatusTone(project.status)}
                dot
              />
              <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                <Calendar className="h-3.5 w-3.5 text-[var(--text-subtle)]" />
                {project.timelineLabel}
              </span>
            </div>

            <h1 className="mt-2 text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
              {project.name}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {project.shortDescription}
            </p>
          </div>

          <div className="w-full max-w-xs space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">Overall Progress</span>
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                {project.progress}%
              </span>
            </div>
            <ProgressBar
              value={project.progress}
              tone={project.status === 'Awaiting Approval' ? 'cyan' : 'green'}
            />
          </div>
        </div>

        {/* Clear Action Callout when Client Input is Needed */}
        {pendingApprovals > 0 && (
          <div className="mt-4 flex flex-col gap-3 rounded-[var(--radius-md)] border border-amber-500/30 bg-[var(--status-warning-muted)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                We Need Your Approval
              </span>
              <p className="mt-0.5 text-xs text-[var(--text-primary)]">
                {project.nextClientAction}
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              className="shrink-0"
              onClick={() => navigate(`/projects/${project.id}/approvals`)}
            >
              Review & Approve ({pendingApprovals})
            </Button>
          </div>
        )}
      </section>

      {/* Clean Project Section Navigation */}
      <div className="overflow-x-auto border-b border-[var(--border-subtle)]">
        <nav
          className="flex min-w-max items-center gap-1.5 pb-2"
          aria-label="Project sections"
        >
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-primary-text)] border border-[var(--border-accent)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] border border-transparent'
                }`
              }
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`font-mono-num rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    tab.highlight
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-[var(--bg-base)] text-[var(--text-muted)]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Active Section */}
      <Outlet context={project} />
    </div>
  );
}
