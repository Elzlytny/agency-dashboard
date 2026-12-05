import { useMemo, useState, type FormEvent } from 'react';
import { GitPullRequest, PlusCircle, Send } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  Badge,
  getPriorityTone,
  getRequestStatusTone,
  getRequestTypeTone,
} from '../../components/ui/StatusBadge';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspaceProject } from '../../layouts/ProjectWorkspaceLayout';
import type { PriorityLevel, RequestType } from '../../types/domain';
import { formatRelativeTime } from '../..//utils/formatters';

const REQUEST_TYPES: RequestType[] = [
  'Bug Report',
  'Change Request',
  'Minor Revision',
];

const PRIORITIES: PriorityLevel[] = ['Critical', 'High', 'Medium', 'Low'];

export function ProjectRequestsTab() {
  const project = useWorkspaceProject();
  const { submitRequest } = usePortal();
  const { showToast } = useToast();

  const [type, setType] = useState<RequestType>('Bug Report');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('Medium');
  const [affectedArea, setAffectedArea] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const [typeFilter, setTypeFilter] = useState<'All' | RequestType>('All');

  const filteredRequests = useMemo(() => {
    return project.requests.filter(
      (r) => typeFilter === 'All' || r.type === typeFilter,
    );
  }, [project.requests, typeFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (title.trim().length < 4) {
      setFormError('Please enter a short summary title (at least 4 characters).');
      return;
    }
    if (description.trim().length < 10) {
      setFormError(
        'Please provide details on expected vs observed behavior or scope change (at least 10 characters).',
      );
      return;
    }

    submitRequest(project.id, {
      type,
      title,
      description,
      priority,
      affectedArea,
    });

    showToast({
      title: `${type} submitted`,
      description: `"${title.trim()}" logged locally with the agency desk.`,
      variant: 'success',
    });

    setTitle('');
    setAffectedArea('');
    setDescription('');
    setPriority('Medium');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Submission Form */}
      <Card className="p-5 lg:col-span-5 h-fit">
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
          <PlusCircle className="h-4 w-4 text-[var(--accent-primary)]" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            New Request or Bug Report
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
          {formError && (
            <div
              role="alert"
              className="rounded-[var(--radius-md)] border border-[var(--border-danger)] bg-[var(--status-danger-muted)] px-3 py-2 text-xs text-[var(--status-danger)]"
            >
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Request Type
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {REQUEST_TYPES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setType(item)}
                  className={`rounded-[var(--radius-md)] px-2 py-2 text-[11px] font-medium border transition-colors cursor-pointer ${
                    type === item
                      ? 'border-[var(--border-accent)] bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="req-title"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Summary Title
            </label>
            <input
              id="req-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                type === 'Bug Report'
                  ? 'e.g., Export button disabled after filtering'
                  : 'e.g., Add quarterly PDF digest option'
              }
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="req-priority"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Priority
              </label>
              <select
                id="req-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-2.5 text-xs text-[var(--text-primary)] focus-ring"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="req-area"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Affected Screen / Module
              </label>
              <input
                id="req-area"
                type="text"
                value={affectedArea}
                onChange={(e) => setAffectedArea(e.target.value)}
                placeholder="e.g., Ledger Export"
                className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="req-desc"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Details
            </label>
            <textarea
              id="req-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe steps to reproduce, scope adjustment, or revision details…"
              className="w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            icon={<Send className="h-3.5 w-3.5" />}
            className="w-full"
          >
            Submit {type}
          </Button>
        </form>
      </Card>

      {/* Submitted Requests List */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Submitted Requests ({filteredRequests.length})
          </h2>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', ...REQUEST_TYPES] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTypeFilter(item)}
                className={`rounded-[var(--radius-md)] px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  typeFilter === item
                    ? 'bg-[var(--accent-secondary-muted)] text-[var(--accent-secondary)] border border-[var(--border-cyan)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {filteredRequests.length === 0 ? (
          <EmptyState
            icon={<GitPullRequest className="h-5 w-5" />}
            title="No requests logged"
            description="Submit a bug report, change request, or minor revision using the form on the left."
          />
        ) : (
          <div className="space-y-3">
            {filteredRequests.map((item) => (
              <Card key={item.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      label={item.type}
                      tone={getRequestTypeTone(item.type)}
                    />
                    <Badge
                      label={item.priority}
                      tone={getPriorityTone(item.priority)}
                    />
                    <span className="text-[11px] text-[var(--text-subtle)]">
                      {item.affectedArea}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      label={item.status}
                      tone={getRequestStatusTone(item.status)}
                      dot
                    />
                    <span className="font-mono-num text-[11px] text-[var(--text-subtle)]">
                      {formatRelativeTime(item.submittedAt)}
                    </span>
                  </div>
                </div>

                <h3 className="mt-2.5 text-sm font-semibold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                  {item.description}
                </p>

                {item.agencyNote && (
                  <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--accent-secondary)]">
                      Agency update:
                    </span>{' '}
                    {item.agencyNote}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
