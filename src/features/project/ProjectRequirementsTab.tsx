import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, ListChecks, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  Badge,
  getApprovalTone,
  getPriorityTone,
} from '../../components/ui/StatusBadge';
import { useWorkspaceProject } from '../../layouts/ProjectWorkspaceLayout';
import type { ApprovalStatus, RequirementCategory } from '../../types/domain';
import { formatShortDate } from '../../utils/formatters';

const CATEGORIES: Array<'All' | RequirementCategory> = [
  'All',
  'Core Feature',
  'Security',
  'Integration',
  'UX / UI',
  'Performance',
];

const STATUS_FILTERS: Array<'All' | ApprovalStatus> = [
  'All',
  'Pending Review',
  'Approved',
  'Changes Requested',
];

export function ProjectRequirementsTab() {
  const project = useWorkspaceProject();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | RequirementCategory
  >('All');
  const [statusFilter, setStatusFilter] = useState<'All' | ApprovalStatus>(
    'All',
  );

  const approvedCount = project.requirements.filter(
    (r) => r.status === 'Approved',
  ).length;
  const pendingCount = project.requirements.filter(
    (r) => r.status !== 'Approved',
  ).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return project.requirements.filter((req) => {
      const matchesCat =
        categoryFilter === 'All' || req.category === categoryFilter;
      const matchesStatus =
        statusFilter === 'All' || req.status === statusFilter;
      const matchesQuery =
        !q ||
        req.code.toLowerCase().includes(q) ||
        req.title.toLowerCase().includes(q) ||
        req.description.toLowerCase().includes(q);
      return matchesCat && matchesStatus && matchesQuery;
    });
  }, [project.requirements, query, categoryFilter, statusFilter]);

  return (
    <div className="space-y-5">
      {/* Summary Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[var(--text-muted)]">
              Total Requirements
            </p>
            <p className="font-mono-num mt-1 text-xl font-semibold text-[var(--text-primary)]">
              {project.requirements.length}
            </p>
          </div>
          <ListChecks className="h-5 w-5 text-[var(--accent-secondary)]" />
        </Card>

        <Card className="p-4 flex items-center justify-between border-[var(--border-accent)]">
          <div>
            <p className="text-xs text-[var(--text-muted)]">Approved Scope</p>
            <p className="font-mono-num mt-1 text-xl font-semibold text-[var(--accent-primary-text)]">
              {approvedCount}
            </p>
          </div>
          <CheckCircle2 className="h-5 w-5 text-[var(--accent-primary)]" />
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[var(--text-muted)]">
              Pending / In Revision
            </p>
            <p className="font-mono-num mt-1 text-xl font-semibold text-amber-300">
              {pendingCount}
            </p>
          </div>
          {pendingCount > 0 ? (
            <Button
              variant="cyan"
              size="sm"
              onClick={() => navigate(`/projects/${project.id}/approvals`)}
            >
              Review
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Clock className="h-5 w-5 text-[var(--text-subtle)]" />
          )}
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search requirement ID, title, or spec…"
              aria-label="Search requirements"
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-[var(--radius-md)] px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)] border border-[var(--border-accent)]'
                    : 'bg-[var(--bg-base)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3">
          <span className="mr-1 text-[11px] text-[var(--text-subtle)]">
            Category:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-[var(--radius-sm)] px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[var(--accent-secondary-muted)] text-[var(--accent-secondary)] border border-[var(--border-cyan)]'
                  : 'bg-[var(--bg-base)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {/* Requirements List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<ListChecks className="h-5 w-5" />}
          title="No requirements match your filters"
          description="Clear your search or category filter to inspect all project requirements."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery('');
                setCategoryFilter('All');
                setStatusFilter('All');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((req) => {
            const isApproved = req.status === 'Approved';
            return (
              <Card
                key={req.id}
                className={`p-4 ${
                  isApproved
                    ? 'border-[var(--border-subtle)]'
                    : 'border-amber-500/30 bg-[var(--bg-surface-elevated)]'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num text-xs font-semibold text-[var(--accent-secondary)]">
                        {req.code}
                      </span>
                      <Badge label={req.category} tone="neutral" />
                      <Badge
                        label={`${req.priority} Priority`}
                        tone={getPriorityTone(req.priority)}
                      />
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {req.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      {req.description}
                    </p>
                    {req.feedbackNote && (
                      <div className="mt-2 rounded-[var(--radius-sm)] border border-[var(--border-danger)] bg-[var(--status-danger-muted)] px-3 py-2 text-xs text-[var(--status-danger)]">
                        Client feedback: {req.feedbackNote}
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <Badge
                      label={req.status}
                      tone={getApprovalTone(req.status)}
                      dot
                    />
                    <span className="font-mono-num text-[11px] text-[var(--text-subtle)]">
                      Updated {formatShortDate(req.updatedAt)}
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
