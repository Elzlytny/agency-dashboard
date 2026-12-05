import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { portalService } from '../services/portalService';
import type {
  ApprovalStatus,
  PortalState,
  PriorityLevel,
  Project,
  ProjectConversation,
  RequestType,
  VoiceAttachment,
} from '../types/domain';

interface PortalContextValue {
  state: PortalState;
  unreadNotificationCount: number;
  unreadInboxCount: number;
  totalPendingApprovals: number;
  getProjectById: (projectId?: string) => Project | undefined;
  getConversationByProjectId: (
    projectId?: string,
  ) => ProjectConversation | undefined;
  approveOrRejectRequirement: (
    projectId: string,
    requirementId: string,
    decision: Exclude<ApprovalStatus, 'Pending Review'>,
    feedbackNote?: string,
  ) => void;
  approveOrRejectDeliverable: (
    projectId: string,
    deliverableId: string,
    decision: Exclude<ApprovalStatus, 'Pending Review'>,
    feedbackNote?: string,
  ) => void;
  submitRequest: (
    projectId: string,
    input: {
      type: RequestType;
      title: string;
      description: string;
      priority: PriorityLevel;
      affectedArea: string;
    },
  ) => void;
  sendMessage: (
    projectId: string,
    payload: {
      kind: 'text' | 'voice';
      content: string;
      voiceAttachment?: VoiceAttachment;
    },
  ) => void;
  markConversationRead: (projectId: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  resetPrototypeData: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PortalState>(() => portalService.loadState());

  useEffect(() => {
    portalService.saveState(state);
  }, [state]);

  const getProjectById = useCallback(
    (projectId?: string) =>
      state.projects.find((project) => project.id === projectId),
    [state.projects],
  );

  const getConversationByProjectId = useCallback(
    (projectId?: string) =>
      state.conversations.find((conv) => conv.projectId === projectId),
    [state.conversations],
  );

  const approveOrRejectRequirement = useCallback(
    (
      projectId: string,
      requirementId: string,
      decision: Exclude<ApprovalStatus, 'Pending Review'>,
      feedbackNote?: string,
    ) => {
      setState((prev) =>
        portalService.updateRequirementApproval(
          prev,
          projectId,
          requirementId,
          decision,
          feedbackNote,
        ),
      );
    },
    [],
  );

  const approveOrRejectDeliverable = useCallback(
    (
      projectId: string,
      deliverableId: string,
      decision: Exclude<ApprovalStatus, 'Pending Review'>,
      feedbackNote?: string,
    ) => {
      setState((prev) =>
        portalService.updateDeliverableApproval(
          prev,
          projectId,
          deliverableId,
          decision,
          feedbackNote,
        ),
      );
    },
    [],
  );

  const submitRequest = useCallback(
    (
      projectId: string,
      input: {
        type: RequestType;
        title: string;
        description: string;
        priority: PriorityLevel;
        affectedArea: string;
      },
    ) => {
      setState((prev) =>
        portalService.submitClientRequest(prev, projectId, input),
      );
    },
    [],
  );

  const sendMessage = useCallback(
    (
      projectId: string,
      payload: {
        kind: 'text' | 'voice';
        content: string;
        voiceAttachment?: VoiceAttachment;
      },
    ) => {
      let createdId = '';
      setState((prev) => {
        const result = portalService.appendConversationMessage(prev, projectId, {
          sender: 'client',
          kind: payload.kind,
          content: payload.content,
          voiceAttachment: payload.voiceAttachment,
        });
        createdId = result.messageId;
        return result.nextState;
      });

      // Simulate delivery confirmation locally (not fake AI voice/reply)
      setTimeout(() => {
        if (!createdId) return;
        setState((prev) => ({
          ...prev,
          conversations: prev.conversations.map((conv) =>
            conv.projectId === projectId
              ? {
                  ...conv,
                  messages: conv.messages.map((m) =>
                    m.id === createdId ? { ...m, status: 'delivered' } : m,
                  ),
                }
              : conv,
          ),
        }));
      }, 450);
    },
    [],
  );

  const markConversationRead = useCallback((projectId: string) => {
    setState((prev) => portalService.markConversationRead(prev, projectId));
  }, []);

  const markNotificationRead = useCallback((notificationId: string) => {
    setState((prev) => portalService.markNotificationRead(prev, notificationId));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => portalService.markAllNotificationsRead(prev));
  }, []);

  const resetPrototypeData = useCallback(() => {
    setState(portalService.resetState());
  }, []);

  const unreadNotificationCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  );

  const unreadInboxCount = useMemo(
    () => state.conversations.reduce((acc, c) => acc + c.unreadCount, 0),
    [state.conversations],
  );

  const totalPendingApprovals = useMemo(
    () =>
      state.projects.reduce(
        (acc, p) =>
          acc +
          p.requirements.filter((r) => r.status === 'Pending Review').length +
          p.deliverables.filter((d) => d.status === 'Pending Review').length,
        0,
      ),
    [state.projects],
  );

  const value = useMemo<PortalContextValue>(
    () => ({
      state,
      unreadNotificationCount,
      unreadInboxCount,
      totalPendingApprovals,
      getProjectById,
      getConversationByProjectId,
      approveOrRejectRequirement,
      approveOrRejectDeliverable,
      submitRequest,
      sendMessage,
      markConversationRead,
      markNotificationRead,
      markAllNotificationsRead,
      resetPrototypeData,
    }),
    [
      state,
      unreadNotificationCount,
      unreadInboxCount,
      totalPendingApprovals,
      getProjectById,
      getConversationByProjectId,
      approveOrRejectRequirement,
      approveOrRejectDeliverable,
      submitRequest,
      sendMessage,
      markConversationRead,
      markNotificationRead,
      markAllNotificationsRead,
      resetPrototypeData,
    ],
  );

  return (
    <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
  );
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
