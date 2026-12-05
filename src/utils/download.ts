import type { ProjectDeliverable } from '../types/domain';
import { getApiUrl } from '../services/apiClient';

export function downloadProjectDeliverable(
  projectId: string,
  deliverable: ProjectDeliverable,
): void {
  const url = getApiUrl(
    `/api/projects/${encodeURIComponent(projectId)}/deliverables/${encodeURIComponent(deliverable.id)}/download`,
  );
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = deliverable.fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}
