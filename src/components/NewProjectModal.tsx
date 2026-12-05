import { useState, type FormEvent } from 'react';
import { Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { usePortal } from '../context/PortalContext';
import { useToast } from '../context/ToastContext';

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
}

export function NewProjectModal({ open, onClose }: NewProjectModalProps) {
  const { createProject } = usePortal();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [idea, setIdea] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 3) {
      setError('Please enter a name for your project.');
      return;
    }
    if (idea.trim().length < 10) {
      setError('Tell us a little more about what you want to build.');
      return;
    }

    setLoading(true);
    try {
      const created = await createProject({
        name: name.trim(),
        idea: idea.trim(),
        targetDate: targetDate || undefined,
      });
      showToast({
        title: 'Project started',
        description:
          'Your Business Analyst has prepared your initial project plan.',
        variant: 'success',
      });
      setName('');
      setIdea('');
      setTargetDate('');
      onClose();
      navigate(`/projects/${created.id}/overview`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to start project.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Start a New Project"
      description="Describe your software idea in plain words. Your Business Analyst will turn it into a clear plan for you to approve."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="new-project-form"
            variant="primary"
            loading={loading}
            icon={<Sparkles className="h-3.5 w-3.5" />}
          >
            Create Project
          </Button>
        </>
      }
    >
      <form id="new-project-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] border border-[var(--border-danger)] bg-[var(--status-danger-muted)] px-3 py-2 text-xs text-[var(--status-danger)]"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="new-proj-name"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Project Name
          </label>
          <input
            id="new-proj-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Customer Booking Portal"
            className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus-ring"
          />
        </div>

        <div>
          <label
            htmlFor="new-proj-idea"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            What would you like us to build?
          </label>
          <textarea
            id="new-proj-idea"
            rows={4}
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="Describe who will use it, what problem it solves, and any important features…"
            className="w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] p-3 text-sm text-[var(--text-primary)] focus-ring"
          />
        </div>

        <div>
          <label
            htmlFor="new-proj-date"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Ideal Launch Date (optional)
          </label>
          <input
            id="new-proj-date"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus-ring"
          />
        </div>
      </form>
    </Modal>
  );
}
