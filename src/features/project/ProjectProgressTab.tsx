import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Badge } from '../../components/ui/StatusBadge';
import { useWorkspaceProject } from '../../layouts/ProjectWorkspaceLayout';
import { formatRelativeTime, formatShortDate } from '../../utils/formatters';

export function ProjectProgressTab() {
  const project = useWorkspaceProject();
  const [showSteps, setShowSteps] = useState(false);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left 7 Columns: Plain-Language Updates Feed */}
      <div className="space-y-6 lg:col-span-7">
        <Card className="p-5">
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
            <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Latest Updates From Us
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Plain-language updates on what we finished and what’s ready for
                you
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {project.updates.map((upd) => (
              <div
                key={upd.id}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {upd.title}
                  </h3>
                  <span className="font-mono-num text-[11px] text-[var(--text-subtle)] shrink-0">
                    {formatRelativeTime(upd.timestamp)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  {upd.summary}
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Project Journey / Stages */}
        <Card className="p-5">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Project Journey
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Where we are today and important dates ahead
              </p>
            </div>
            <span className="font-mono-num text-xs font-semibold text-[var(--accent-primary-text)]">
              {project.progress}% complete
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
                        label={
                          isDone
                            ? 'Finished'
                            : isActive
                              ? 'Working On It'
                              : 'Coming Up'
                        }
                        tone={isDone ? 'green' : isActive ? 'cyan' : 'neutral'}
                      />
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {ms.summary}
                    </p>
                    <p className="font-mono-num mt-2 text-[11px] text-[var(--text-subtle)]">
                      Target date: {formatShortDate(ms.targetDate)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Right 5 Columns: Current Work + Progressive Disclosure Checklist */}
      <div className="space-y-6 lg:col-span-5">
        <Card className="p-5">
          <h2 className="border-b border-[var(--border-subtle)] pb-3 text-sm font-semibold text-[var(--text-primary)]">
            What We’re Working On
          </h2>
          <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
            {project.activeSprint.name.replace('Current Focus — ', '')}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
            {project.activeSprint.goal}
          </p>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">Current stage</span>
              <span className="font-mono-num font-semibold text-[var(--accent-primary-text)]">
                {project.activeSprint.progress}%
              </span>
            </div>
            <ProgressBar value={project.activeSprint.progress} tone="green" />
          </div>
        </Card>

        <Card className="p-5">
          <button
            type="button"
            onClick={() => setShowSteps((v) => !v)}
            className="flex w-full items-center justify-between text-left cursor-pointer"
          >
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Current Step Checklist
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {
                  project.tasks.filter((t) => t.status === 'Completed').length
                }{' '}
                of {project.tasks.length} steps finished
              </p>
            </div>
            {showSteps ? (
              <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
            )}
          </button>

          {showSteps && (
            <div className="mt-4 space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
              {project.tasks.map((task) => {
                const done = task.status === 'Completed';
                return (
                  <div
                    key={task.id}
                    className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3"
                  >
                    {done ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                    ) : (
                      <Clock className="mt-0.5 h-4 w-4 text-[var(--accent-secondary)] shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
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
                        {done
                          ? 'Finished'
                          : `Planned for ${formatShortDate(task.dueDate)}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
