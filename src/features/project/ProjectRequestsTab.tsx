import { useState, type FormEvent } from 'react';
import {
  ChevronDown,
  ChevronUp,
  MessageSquarePlus,
  Send,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  Badge,
  getRequestStatusLabel,
  getRequestStatusTone,
  getRequestTypeLabel,
  getRequestTypeTone,
} from '../../components/ui/StatusBadge';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspaceProject } from '../../layouts/ProjectWorkspaceLayout';
import type { PriorityLevel, RequestType } from '../../types/domain';
import { formatRelativeTime } from '../../utils/formatters';

const TOPIC_CHOICES: Array<{ value: RequestType; label: string }> = [
  { value: 'Change Request', label: 'Request a Change' },
  { value: 'Bug Report', label: 'Something Isn’t Working' },
  { value: 'New Feature', label: 'New Idea' },
  { value: 'General Question', label: 'Ask a Question' },
];

const URGENCY_OPTIONS: Array<{ value: PriorityLevel; label: string }> = [
  { value: 'Medium', label: 'Normal' },
  { value: 'High', label: 'Soon' },
  { value: 'Critical', label: 'Urgent' },
  { value: 'Low', label: 'No rush' },
];

export function ProjectRequestsTab() {
  const project = useWorkspaceProject();
  const { submitRequest } = usePortal();
  const { showToast } = useToast();

  const [type, setType] = useState<RequestType>('Change Request');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('Medium');
  const [affectedArea, setAffectedArea] = useState('');
  const [showOptional, setShowOptional] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (title.trim().length < 4) {
      setFormError('Please add a short summary (at least 4 characters).');
      return;
    }
    if (description.trim().length < 10) {
      setFormError(
        'Please describe what you need in a sentence or two (at least 10 characters).',
      );
      return;
    }

    setSubmitting(true);
    try {
      await submitRequest(project.id, {
        type,
        title,
        description,
        priority,
        affectedArea,
      });

      showToast({
        title: 'Request sent',
        description: 'Our team received your note and scheduled an update.',
        variant: 'success',
      });

      setTitle('');
      setAffectedArea('');
      setDescription('');
      setPriority('Medium');
      setShowOptional(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to send request.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Simple Natural-Language Request Form */}
      <Card className="p-5 lg:col-span-5 h-fit">
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
          <MessageSquarePlus className="h-4 w-4 text-[var(--accent-primary)]" />
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Tell Us What You Need
            </h2>
            <p className="text-[11px] text-[var(--text-muted)]">
              Describe a change, a problem, an idea, or a question in plain
              words.
            </p>
          </div>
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
            <label
              htmlFor="req-title"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              What is this about?
            </label>
            <input
              id="req-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Make the download button easier to find"
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
            />
          </div>

          <div>
            <label
              htmlFor="req-desc"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Tell us more
            </label>
            <textarea
              id="req-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what you noticed or what you would like us to do…"
              className="w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Topic (optional)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {TOPIC_CHOICES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setType(item.value)}
                  className={`rounded-[var(--radius-md)] px-2.5 py-2 text-[11px] font-medium border transition-colors cursor-pointer ${
                    type === item.value
                      ? 'border-[var(--border-accent)] bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Progressive Disclosure for Extra Details */}
          <div className="border-t border-[var(--border-subtle)] pt-3">
            <button
              type="button"
              onClick={() => setShowOptional((v) => !v)}
              className="flex w-full items-center justify-between text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <span>Add urgency or page details (optional)</span>
              {showOptional ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {showOptional && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="req-priority"
                    className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    How urgent?
                  </label>
                  <select
                    id="req-priority"
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as PriorityLevel)
                    }
                    className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-2.5 text-xs text-[var(--text-primary)] focus-ring"
                  >
                    {URGENCY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="req-area"
                    className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Which screen?
                  </label>
                  <input
                    id="req-area"
                    type="text"
                    value={affectedArea}
                    onChange={(e) => setAffectedArea(e.target.value)}
                    placeholder="e.g., Home screen"
                    className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
                  />
                </div>
              </div>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={submitting}
            icon={<Send className="h-3.5 w-3.5" />}
            className="w-full"
          >
            Send Request
          </Button>
        </form>
      </Card>

      {/* Submitted Requests List */}
      <div className="space-y-4 lg:col-span-7">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Your Past Requests ({project.requests.length})
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Track changes, fixes, or questions you’ve shared with our team.
          </p>
        </div>

        {project.requests.length === 0 ? (
          <EmptyState
            icon={<MessageSquarePlus className="h-5 w-5" />}
            title="No requests sent yet"
            description="Whenever you want to adjust something or ask for help, send us a note on the left."
          />
        ) : (
          <div className="space-y-3">
            {project.requests.map((item) => (
              <Card key={item.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      label={getRequestTypeLabel(item.type)}
                      tone={getRequestTypeTone(item.type)}
                    />
                    {item.affectedArea && (
                      <span className="text-[11px] text-[var(--text-subtle)]">
                        {item.affectedArea}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      label={getRequestStatusLabel(item.status)}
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
                      Our reply:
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
