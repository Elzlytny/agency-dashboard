import type { ProjectDeliverable } from '../types/domain';
import { getApprovalLabel } from '../components/ui/StatusBadge';

export function downloadMockDeliverable(
  deliverable: ProjectDeliverable,
  projectName: string,
): void {
  const content = [
    `VEKTOR SOFTWARE AGENCY — PROJECT FILE SUMMARY`,
    `=============================================`,
    `Project:        ${projectName}`,
    `File Title:     ${deliverable.name}`,
    `Version:        ${deliverable.version}`,
    `Shared On:      ${deliverable.submittedAt}`,
    `Status:         ${getApprovalLabel(deliverable.status)}`,
    ``,
    `Description`,
    `-----------`,
    deliverable.summary,
    ``,
    `Note: This is a sample file generated in preview mode`,
    `so you can test downloading files from your project.`,
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = deliverable.fileName.includes('.')
    ? `${deliverable.fileName}.txt`
    : `${deliverable.fileName}-summary.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
