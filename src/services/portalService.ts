import { apiRequest } from './apiClient';
import type {
  ApprovalStatus,
  PortalState,
  PriorityLevel,
  Project,
  ProjectConversation,
  RequestType,
} from '../types/domain';

export interface CreateProjectInput {
  name: string;
  idea: string;
  targetDate?: string;
}

export const portalService = {
  async fetchDashboardSummary(): Promise<PortalState> {
    return apiRequest<PortalState>('/api/dashboard/summary');
  },

  async createProject(input: CreateProjectInput): Promise<Project> {
    const res = await apiRequest<{ project: Project }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.project;
  },

  async decideRequirement(
    projectId: string,
    requirementId: string,
    decision: Exclude<ApprovalStatus, 'Pending Review'>,
    feedbackNote?: string,
  ): Promise<Project> {
    const res = await apiRequest<{ project: Project }>(
      `/api/projects/${encodeURIComponent(projectId)}/requirements/${encodeURIComponent(requirementId)}/decision`,
      {
        method: 'POST',
        body: JSON.stringify({ decision, feedbackNote }),
      },
    );
    return res.project;
  },

  async decideDeliverable(
    projectId: string,
    deliverableId: string,
    decision: Exclude<ApprovalStatus, 'Pending Review'>,
    feedbackNote?: string,
  ): Promise<Project> {
    const res = await apiRequest<{ project: Project }>(
      `/api/projects/${encodeURIComponent(projectId)}/deliverables/${encodeURIComponent(deliverableId)}/decision`,
      {
        method: 'POST',
        body: JSON.stringify({ decision, feedbackNote }),
      },
    );
    return res.project;
  },

  async submitRequest(
    projectId: string,
    input: {
      type: RequestType;
      title: string;
      description: string;
      priority: PriorityLevel;
      affectedArea: string;
    },
  ): Promise<Project> {
    const res = await apiRequest<{ project: Project }>(
      `/api/projects/${encodeURIComponent(projectId)}/revisions`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    );
    return res.project;
  },

  async sendTextMessage(
    projectId: string,
    content: string,
  ): Promise<ProjectConversation> {
    const res = await apiRequest<{ conversation: ProjectConversation }>(
      `/api/conversations/${encodeURIComponent(projectId)}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({ content }),
      },
    );
    return res.conversation;
  },

  async sendVoiceMessage(
    projectId: string,
    input: {
      audioBlob?: Blob;
      durationSeconds: number;
      waveformBars: number[];
      label: string;
      isSimulation: boolean;
    },
  ): Promise<ProjectConversation> {
    const form = new FormData();
    form.append('durationSeconds', String(input.durationSeconds));
    form.append('waveform', JSON.stringify(input.waveformBars));
    form.append('label', input.label);
    form.append('isSimulation', input.isSimulation ? 'true' : 'false');
    if (input.audioBlob) {
      form.append('audio', input.audioBlob, 'voice-message.wav');
    }

    const res = await apiRequest<{ conversation: ProjectConversation }>(
      `/api/conversations/${encodeURIComponent(projectId)}/voice`,
      {
        method: 'POST',
        body: form,
      },
    );
    return res.conversation;
  },

  async markConversationRead(projectId: string): Promise<ProjectConversation> {
    const res = await apiRequest<{ conversation: ProjectConversation }>(
      `/api/conversations/${encodeURIComponent(projectId)}/read`,
      { method: 'POST' },
    );
    return res.conversation;
  },

  async markNotificationRead(notificationId: string): Promise<void> {
    await apiRequest(
      `/api/notifications/${encodeURIComponent(notificationId)}/read`,
      { method: 'POST' },
    );
  },

  async markAllNotificationsRead(): Promise<void> {
    await apiRequest('/api/notifications/read-all', { method: 'POST' });
  },
};
