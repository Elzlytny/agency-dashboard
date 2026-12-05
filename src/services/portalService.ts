import { INITIAL_PORTAL_STATE } from '../data/mockData';
import type {
  ActivityEvent,
  ApprovalStatus,
  ClientRequestItem,
  ConversationMessage,
  PortalState,
  PriorityLevel,
  Project,
  RequestType,
  VoiceAttachment,
} from '../types/domain';
import { AGENCY_BRAND } from '../config/brand';

const PORTAL_STORAGE_KEY = 'vektor_portal_state_v1';

/**
 * Clean frontend data service abstraction.
 * Currently backed by local mock data + localStorage persistence;
 * can be swapped with async API calls when the backend is introduced.
 */
export const portalService = {
  loadState(): PortalState {
    try {
      const raw = localStorage.getItem(PORTAL_STORAGE_KEY);
      if (!raw) {
        return structuredClone(INITIAL_PORTAL_STATE);
      }
      const parsed = JSON.parse(raw) as PortalState;
      if (!parsed || !Array.isArray(parsed.projects)) {
        return structuredClone(INITIAL_PORTAL_STATE);
      }
      return parsed;
    } catch {
      return structuredClone(INITIAL_PORTAL_STATE);
    }
  },

  saveState(state: PortalState): void {
    try {
      // Avoid persisting ephemeral object URLs across full page reloads
      const sanitised: PortalState = {
        ...state,
        conversations: state.conversations.map((conv) => ({
          ...conv,
          messages: conv.messages.map((msg) =>
            msg.voiceAttachment?.audioUrl?.startsWith('blob:')
              ? {
                  ...msg,
                  voiceAttachment: {
                    ...msg.voiceAttachment,
                    audioUrl: undefined,
                  },
                }
              : msg,
          ),
        })),
      };
      localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(sanitised));
    } catch {
      // Ignore storage quota errors in prototype mode
    }
  },

  resetState(): PortalState {
    localStorage.removeItem(PORTAL_STORAGE_KEY);
    return structuredClone(INITIAL_PORTAL_STATE);
  },

  updateRequirementApproval(
    state: PortalState,
    projectId: string,
    requirementId: string,
    decision: Exclude<ApprovalStatus, 'Pending Review'>,
    feedbackNote?: string,
  ): PortalState {
    const now = new Date().toISOString();
    let targetProjectName = '';
    let targetReqTitle = '';

    const projects = state.projects.map((project) => {
      if (project.id !== projectId) return project;
      targetProjectName = project.name;
      const requirements = project.requirements.map((req) => {
        if (req.id !== requirementId) return req;
        targetReqTitle = `${req.code} (${req.title})`;
        return {
          ...req,
          status: decision,
          updatedAt: now,
          feedbackNote: decision === 'Changes Requested' ? feedbackNote : undefined,
        };
      });

      const pendingCount =
        requirements.filter((r) => r.status !== 'Approved').length +
        project.deliverables.filter((d) => d.status !== 'Approved').length;

      const updatedStatus: Project['status'] =
        project.status === 'Completed'
          ? 'Completed'
          : pendingCount === 0
            ? 'In Progress'
            : project.status;

      return {
        ...project,
        requirements,
        lastActivityAt: now,
        status: updatedStatus,
      };
    });

    const newActivity: ActivityEvent = {
      id: `act-${Date.now()}`,
      projectId,
      projectName: targetProjectName,
      title:
        decision === 'Approved'
          ? `Approved requirement ${targetReqTitle}`
          : `Requested changes on ${targetReqTitle}`,
      detail:
        feedbackNote?.trim() ||
        (decision === 'Approved'
          ? 'Requirement signed off by client.'
          : 'Client submitted revision notes for review.'),
      timestamp: now,
      kind: 'approval',
    };

    return {
      ...state,
      projects,
      activities: [newActivity, ...state.activities].slice(0, 20),
    };
  },

  updateDeliverableApproval(
    state: PortalState,
    projectId: string,
    deliverableId: string,
    decision: Exclude<ApprovalStatus, 'Pending Review'>,
    feedbackNote?: string,
  ): PortalState {
    const now = new Date().toISOString();
    let targetProjectName = '';
    let targetDeliverableName = '';

    const projects = state.projects.map((project) => {
      if (project.id !== projectId) return project;
      targetProjectName = project.name;
      const deliverables = project.deliverables.map((del) => {
        if (del.id !== deliverableId) return del;
        targetDeliverableName = `${del.name} (${del.version})`;
        return {
          ...del,
          status: decision,
          feedbackNote: decision === 'Changes Requested' ? feedbackNote : undefined,
        };
      });

      const pendingDeliverables = deliverables.filter(
        (d) => d.status !== 'Approved',
      ).length;

      const updatedStatus =
        project.status === 'Awaiting Approval' &&
        pendingDeliverables === 0 &&
        decision === 'Approved'
          ? 'In Progress'
          : project.status;

      return {
        ...project,
        deliverables,
        status: updatedStatus,
        lastActivityAt: now,
      };
    });

    const newActivity: ActivityEvent = {
      id: `act-${Date.now()}`,
      projectId,
      projectName: targetProjectName,
      title:
        decision === 'Approved'
          ? `Approved deliverable ${targetDeliverableName}`
          : `Requested changes on ${targetDeliverableName}`,
      detail:
        feedbackNote?.trim() ||
        (decision === 'Approved'
          ? 'Deliverable accepted for next delivery phase.'
          : 'Client requested deliverable revisions.'),
      timestamp: now,
      kind: 'deliverable',
    };

    return {
      ...state,
      projects,
      activities: [newActivity, ...state.activities].slice(0, 20),
    };
  },

  submitClientRequest(
    state: PortalState,
    projectId: string,
    input: {
      type: RequestType;
      title: string;
      description: string;
      priority: PriorityLevel;
      affectedArea: string;
    },
  ): PortalState {
    const now = new Date().toISOString();
    let targetProjectName = '';

    const createdRequest: ClientRequestItem = {
      id: `reqst-${Date.now()}`,
      type: input.type,
      title: input.title.trim(),
      description: input.description.trim(),
      priority: input.priority,
      affectedArea: input.affectedArea.trim() || 'General Workspace',
      status: 'Submitted',
      submittedAt: now,
      agencyNote: `Logged with ${AGENCY_BRAND.businessAnalystName} for triage.`,
    };

    const projects = state.projects.map((project) => {
      if (project.id !== projectId) return project;
      targetProjectName = project.name;
      return {
        ...project,
        requests: [createdRequest, ...project.requests],
        lastActivityAt: now,
      };
    });

    const newActivity: ActivityEvent = {
      id: `act-${Date.now()}`,
      projectId,
      projectName: targetProjectName,
      title: `Submitted ${input.type}: ${createdRequest.title}`,
      detail: `${input.priority} priority • ${createdRequest.affectedArea}`,
      timestamp: now,
      kind: 'request',
    };

    return {
      ...state,
      projects,
      activities: [newActivity, ...state.activities].slice(0, 20),
    };
  },

  appendConversationMessage(
    state: PortalState,
    projectId: string,
    payload: {
      sender: 'client' | 'agency';
      kind: 'text' | 'voice';
      content: string;
      voiceAttachment?: VoiceAttachment;
    },
  ): { nextState: PortalState; messageId: string } {
    const now = new Date().toISOString();
    const messageId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let targetProjectName = '';

    const message: ConversationMessage = {
      id: messageId,
      projectId,
      sender: payload.sender,
      senderName:
        payload.sender === 'client'
          ? state.user.name
          : AGENCY_BRAND.businessAnalystName,
      kind: payload.kind,
      content: payload.content,
      timestamp: now,
      status: payload.sender === 'client' ? 'sent' : 'delivered',
      voiceAttachment: payload.voiceAttachment,
    };

    const conversations = state.conversations.map((conv) => {
      if (conv.projectId !== projectId) return conv;
      targetProjectName = conv.projectName;
      return {
        ...conv,
        status: payload.sender === 'client' ? ('Active' as const) : conv.status,
        unreadCount: payload.sender === 'agency' ? conv.unreadCount + 1 : 0,
        lastMessagePreview: payload.content,
        lastUpdatedAt: now,
        messages: [...conv.messages, message],
      };
    });

    const newActivity: ActivityEvent = {
      id: `act-${Date.now()}`,
      projectId,
      projectName: targetProjectName,
      title:
        payload.kind === 'voice'
          ? 'Voice message shared in Agency Conversation'
          : 'Message sent to Business Analyst',
      detail: payload.content,
      timestamp: now,
      kind: 'message',
    };

    return {
      messageId,
      nextState: {
        ...state,
        conversations,
        activities: [newActivity, ...state.activities].slice(0, 20),
      },
    };
  },

  markConversationRead(state: PortalState, projectId: string): PortalState {
    return {
      ...state,
      conversations: state.conversations.map((conv) =>
        conv.projectId === projectId
          ? {
              ...conv,
              unreadCount: 0,
              messages: conv.messages.map((m) =>
                m.sender === 'agency' ? { ...m, status: 'read' } : m,
              ),
            }
          : conv,
      ),
    };
  },

  markNotificationRead(state: PortalState, notificationId: string): PortalState {
    return {
      ...state,
      notifications: state.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n,
      ),
    };
  },

  markAllNotificationsRead(state: PortalState): PortalState {
    return {
      ...state,
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    };
  },
};
