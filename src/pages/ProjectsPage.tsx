import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Flag,
  FolderKanban,
  Search,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  Badge,
  getProjectStatusTone,
} from '../components/ui/StatusBadge';
import { usePortal } from '../context/PortalContext';
import type { ProjectStatus } from '../types/domain';
import { formatRelativeTime, formatShortDate } from '../utils/formatters';

const STATUS_FILTERS: Array<'All' | ProjectStatus> = [
  'All',
  'In Progress',
  'Awaiting Approval',
  'Completed',
  'On Hold',
];

export function ProjectsPage() {
  const { state } = usePortal();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.projects.filter((project) => {
      const matchesStatus =
        statusFilter === 'All' || project.status === statusFilter;
      const matchesQuery =
        !q ||
        project.name.toLowerCase().includes(q) ||
        project.code.toLowerCase().includes(q) ||
        project.shortDescription.toLowerCase().includes(q) ||
        project.currentPhase.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [state.projects, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-secondary)]">
            Client Portfolio
          </span>
          <h1 className="mt-1 text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
            My Projects
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Select any project to open its dedicated workspace, review
            deliverables, or message your Business Analyst.
          </p>
        </div>
        <div className="font-mono-num text-xs text-[var(--text-muted)]">
          Showing {filteredProjects.length} of {state.projects.length} projects
        </div>
      </div>

      {/* Search and Status Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects by name, code, or phase…"
              aria-label="Search projects"
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter projects by status"
          >
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-[var(--radius-md)] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)] border border-[var(--border-accent)]'
                      : 'bg-[var(--bg-base)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Project Grid */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-5 w-5" />}
          title="No matching projects"
          description="Try adjusting your search keywords or clearing the status filter."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredProjects.map((project) => {
            const pendingApprovals =
              project.requirements.filter((r) => r.status === 'Pending Review')
                .length +
              project.deliverables.filter((d) => d.status === 'Pending Review')
                .length;

            return (
              <Card
                key={project.id}
                interactive
                onClick={() => navigate(`/projects/${project.id}/overview`)}
                className="flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num rounded bg-[var(--bg-base)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-secondary)] border border-[var(--border-subtle)]">
                        {project.code}
                      </span>
                      <Badge
                        label={project.status}
                        tone={getProjectStatusTone(project.status)}
                        dot
                      />
                    </div>
                    {pendingApprovals > 0 && (
                      <Badge
                        label={`${pendingApprovals} Pending Review`}
                        tone="amber"
                      />
                    )}
                  </div>

                  <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)] flex items-center justify-between gap-2">
                    <span>{project.name}</span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--text-subtle)] shrink-0" />
                  </h2>

                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    {project.shortDescription}
                  </p>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-muted)]">
                        Phase:{' '}
                        <span className="font-medium text-[var(--text-secondary)]">
                          {project.currentPhase}
                        </span>
                      </span>
                      <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                        {project.progress}%
                      </span>
                    </div>
                    <ProgressBar
                      value={project.progress}
                      tone={
                        project.status === 'Awaiting Approval'
                          ? 'cyan'
                          : 'green'
                      }
                    />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-2 border-t border-[var(--border-subtle)] pt-3.5 text-[11px] text-[var(--text-muted)] sm:grid-cols-3">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[var(--text-subtle)] shrink-0" />
                    <span className="truncate">{project.timelineLabel}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Flag className="h-3.5 w-3.5 text-[var(--accent-secondary)] shrink-0" />
                    <span className="truncate" title={project.nextMilestone}>
                      {project.nextMilestone} (
                      {formatShortDate(project.nextMilestoneDate)})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:justify-end">
                    <Clock className="h-3.5 w-3.5 text-[var(--text-subtle)] shrink-0" />
                    <span>
                      Updated {formatRelativeTime(project.lastActivityAt)}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
