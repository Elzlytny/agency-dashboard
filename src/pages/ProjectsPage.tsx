import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Clock,
  FolderKanban,
  Plus,
  Search,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { NewProjectModal } from '../components/NewProjectModal';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  Badge,
  getProjectStatusLabel,
  getProjectStatusTone,
} from '../components/ui/StatusBadge';
import { usePortal } from '../context/PortalContext';
import type { ProjectStatus } from '../types/domain';
import { formatRelativeTime, formatShortDate } from '../utils/formatters';

const STATUS_OPTIONS: Array<{ value: 'All' | ProjectStatus; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Awaiting Approval', label: 'Needs Your Approval' },
  { value: 'Completed', label: 'Completed' },
  { value: 'On Hold', label: 'Paused' },
];

export function ProjectsPage() {
  const { state } = usePortal();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.projects.filter((project) => {
      const matchesStatus =
        statusFilter === 'All' || project.status === statusFilter;
      const matchesQuery =
        !q ||
        project.name.toLowerCase().includes(q) ||
        project.shortDescription.toLowerCase().includes(q) ||
        project.currentPhase.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [state.projects, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
            My Projects
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Choose a project to check progress, view files, or chat with us.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono-num text-xs text-[var(--text-muted)]">
            Showing {filteredProjects.length} of {state.projects.length}
          </span>
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="h-3.5 w-3.5" />}
            onClick={() => setNewProjectOpen(true)}
          >
            New Project
          </Button>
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
              placeholder="Search your projects…"
              aria-label="Search projects"
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter projects by status"
          >
            {STATUS_OPTIONS.map((option) => {
              const active = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setStatusFilter(option.value)}
                  className={`rounded-[var(--radius-md)] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)] border border-[var(--border-accent)]'
                      : 'bg-[var(--bg-base)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {option.label}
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
          description="Try a different search word or show all projects."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
              }}
            >
              Show All Projects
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge
                      label={getProjectStatusLabel(project.status)}
                      tone={getProjectStatusTone(project.status)}
                      dot
                    />
                    {pendingApprovals > 0 && (
                      <Badge
                        label={`${pendingApprovals} waiting for approval`}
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
                        Currently:{' '}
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

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5 text-[11px] text-[var(--text-muted)]">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[var(--accent-secondary)] shrink-0" />
                    <span>
                      Next date: {formatShortDate(project.nextMilestoneDate)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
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

      <NewProjectModal
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
      />
    </div>
  );
}
