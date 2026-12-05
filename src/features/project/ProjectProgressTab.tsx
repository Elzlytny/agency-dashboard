import { CheckCircle2, Circle, Clock, Layers } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Badge } from '../../components/ui/StatusBadge';
import { useWorkspaceProject } from '../../layouts/ProjectWorkspaceLayout';
import { formatRelativeTime, formatShortDate } from '../../utils/formatters';

export function ProjectProgressTab() {
  const project = useWorkspaceProject();

  const completedTasks = project.tasks.filter(
    (t) => t.status === 'Completed',
  ).length;
  const pendingTasks = project.tasks.filter((t) => t.status !== 'Completed');

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left 7 Columns: Milestone Timeline Visualization */}
      <div className="space-y-6 lg:col-span-7">
        <Card className="p-5">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Delivery Milestone Timeline
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Chronological execution roadmap and completion tracking
              </p>
            </div>
            <span className="font-mono-num text-xs text-[var(--accent-primary-text)]">
              {project.progress}% overall
            </span>
          </div>

          <div className="mt-5 space-y-0">
            {project.milestones.map((ms, index) => {
              const isLast = index === project.milestones.length - 1;
              const isDone = ms.status === 'Completed';
              const isActive = ms.status === 'In Progress';

              return (
                <div key={ms.id} className="relative flex gap-4 pb-6 last:pb-0">
                  {!isLast && (
                    <span
                      className={`absolute left-[11px] top-6 bottom-0 w-px ${
                        isDone
                          ? 'bg-[var(--accent-primary)]'
                          : 'bg-[var(--border-default)]'
                      }`}
                    />
                  )}

                  <div className="relative z-10 mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckCircle2 className="h-6 w-6 text-[var(--accent-primary)] bg-[var(--bg-surface)] rounded-full" />
                    ) : isActive ? (
                      <Clock className="h-6 w-6 text-[var(--accent-secondary)] bg-[var(--bg-surface)] rounded-full p-0.5" />
                    ) : (
                      <Circle className="h-6 w-6 text-[var(--text-subtle)] bg-[var(--bg-surface)] rounded-full p-0.5" />
                    )}
                  </div>

                  <div className="flex-1 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {ms.title}
                      </h3>
                      <Badge
                        label={ms.status}
                        tone={
                          isDone ? 'green' : isActive ? 'cyan' : 'neutral'
                        }
                      />
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {ms.summary}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-4">
                      <span className="font-mono-num text-[11px] text-[var(--text-subtle)]">
                        Target: {formatShortDate(ms.targetDate)}
                      </span>
                      <div className="w-36">
                        <ProgressBar
                          value={ms.completionPercent}
                          tone={isDone ? 'green' : 'cyan'}
                          size="sm"
                          showLabel
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Agency Updates */}
        <Card className="p-5">
          <h2 className="border-b border-[var(--border-subtle)] pb-3 text-sm font-semibold text-[var(--text-primary)]">
            Agency Delivery Updates
          </h2>
          <div className="mt-3 space-y-3">
            {project.updates.map((upd) => (
              <div
                key={upd.id}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge label={upd.category} tone="cyan" />
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {upd.title}
                    </span>
                  </div>
                  <span className="font-mono-num text-[11px] text-[var(--text-subtle)]">
                    {formatRelativeTime(upd.timestamp)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                  {upd.summary}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Right 5 Columns: Sprint Progress & Client-Facing Tasks */}
      <div className="space-y-6 lg:col-span-5">
        <Card className="p-5">
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
            <Layers className="h-4 w-4 text-[var(--accent-secondary)]" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Active Sprint Progress
            </h2>
          </div>

          <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
            {project.activeSprint.name}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {project.activeSprint.goal}
          </p>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">
                {project.activeSprint.completedItems}/
                {project.activeSprint.totalItems} sprint items done
              </span>
              <span className="font-mono-num font-semibold text-[var(--accent-primary-text)]">
                {project.activeSprint.progress}%
              </span>
            </div>
            <ProgressBar value={project.activeSprint.progress} tone="green" />
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Deliverable Tasks
            </h2>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              {completedTasks}/{project.tasks.length} completed
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            {project.tasks.map((task) => {
              const done = task.status === 'Completed';
              return (
                <div
                  key={task.id}
                  className="flex items-start justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {done ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                    ) : (
                      <Clock className="mt-0.5 h-4 w-4 text-[var(--accent-secondary)] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-medium ${
                          done
                            ? 'text-[var(--text-muted)] line-through'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="font-mono-num mt-0.5 text-[10px] text-[var(--text-subtle)]">
                        Due {formatShortDate(task.dueDate)}
                      </p>
                    </div>
                  </div>
                  <Badge
                    label={task.status}
                    tone={
                      done
                        ? 'green'
                        : task.status === 'In Progress'
                          ? 'cyan'
                          : 'neutral'
                    }
                  />
                </div>
              );
            })}
          </div>

          {pendingTasks.length === 0 && (
            <p className="mt-3 text-xs text-[var(--accent-primary-text)]">
              All scheduled milestone tasks are completed.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
