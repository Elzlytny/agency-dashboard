import { useState } from 'react';
import { ChevronDown, ChevronUp, ListChecks } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import {
  Badge,
  getApprovalLabel,
  getApprovalTone,
  getCategoryLabel,
} from '../../components/ui/StatusBadge';
import { useWorkspaceProject } from '../../layouts/ProjectWorkspaceLayout';
import type { RequirementCategory } from '../../types/domain';

export function ProjectRequirementsTab() {
  const project = useWorkspaceProject();
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const grouped = project.requirements.reduce<
    Record<RequirementCategory, typeof project.requirements>
  >(
    (acc, req) => {
      acc[req.category].push(req);
      return acc;
    },
    {
      'Core Feature': [],
      Security: [],
      Integration: [],
      'UX / UI': [],
      Performance: [],
    },
  );

  const categories = (Object.keys(grouped) as RequirementCategory[]).filter(
    (cat) => grouped[cat].length > 0,
  );

  const pendingCount = project.requirements.filter(
    (r) => r.status === 'Pending Review',
  ).length;

  return (
    <div className="space-y-5">
      <Card className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ListChecks className="mt-0.5 h-5 w-5 text-[var(--accent-secondary)] shrink-0" />
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              What We’re Building For You
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              A friendly overview of the features and goals agreed for{' '}
              {project.name}. Click any item to read more details.
            </p>
          </div>
        </div>
        {pendingCount > 0 && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(`/projects/${project.id}/approvals`)}
          >
            Review {pendingCount} Waiting
          </Button>
        )}
      </Card>

      <div className="space-y-4">
        {categories.map((category) => (
          <Card key={category} className="p-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
              {getCategoryLabel(category)}
            </h3>
            <div className="space-y-2">
              {grouped[category].map((item) => {
                const isExpanded = expandedId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : item.id)
                      }
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer hover:bg-[var(--bg-surface-elevated)]"
                    >
                      <span className="text-sm font-medium text-[var(--text-primary)]">
                        {item.title}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge
                          label={getApprovalLabel(item.status)}
                          tone={getApprovalTone(item.status)}
                          dot
                        />
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-[var(--border-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)] space-y-2">
                        <p>{item.description}</p>
                        {item.feedbackNote && (
                          <p className="text-[var(--status-danger)]">
                            Your note: {item.feedbackNote}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
