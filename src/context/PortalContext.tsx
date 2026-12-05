import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  portalService,
  type CreateProjectInput,
} from '../services/portalService';
import type {
  ApprovalStatus,
  PortalState,
  PriorityLevel,
  Project,
  ProjectConversation,
  RequestType,
} from '../types/domain';
import { useAuth } from './AuthContext';

interface PortalContextValue {
  state: PortalState;
  isLoading: boolean;
  unreadNotificationCount: number;
  unreadInboxCount: number;
  totalPendingApprovals: number;
  refreshPortal: () => Promise<void>;
  getProjectById: (projectId?: string) => Project | undefined;
  getConversationByProjectId: (
    projectId?: string,
  ) => ProjectConversation | undefined;
  createProject: (input: CreateProjectInput) => Promise<Project>;
  approveOrRejectRequirement: (
    projectId: string,
    requirementId: string,
    decision: Exclude<ApprovalStatus, 'Pending Review'>,
    feedbackNote?: string,
  ) => Promise<void>;
  approveOrRejectDeliverable: (
    projectId: string,
    deliverableId: string,
    decision: Exclude<ApprovalStatus, 'Pending Review'>,
    feedbackNote?: string,
  ) => Promise<void>;
  submitRequest: (
    projectId: string,
    input: {
      type: RequestType;
      title: string;
      description: string;
      priority: PriorityLevel;
      affectedArea: string;
    },
  ) => Promise<void>;
  sendMessage: (
    projectId: string,
    payload: {
      kind: 'text' | 'voice';
      content: string;
      audioBlob?: Blob;
      durationSeconds?: number;
      waveformBars?: number[];
      label?: string;
      isSimulation?: boolean;
    },
  ) => Promise<void>;
  markConversationRead: (projectId: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const EMPTY_STATE: PortalState = {
  user: {
    id: '',
    name: '',
    email: '',
    role: 'Client',
    company: '',
    avatarInitials: 'CL',
  },
  projects: [],
  conversations: [],
  notifications: [],
  activities: [],
};

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const [state, setState] = useState<PortalState>(EMPTY_STATE);
  const [isLoading, setIsLoading] = useState(false);

  const refreshPortal = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const next = await portalService.fetchDashboardSummary();
      setState(next);
    } catch {
      // Keep last known state on transient background refresh error
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setState(EMPTY_STATE);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    portalService
      .fetchDashboardSummary()
      .then((next) => {
        if (!cancelled) setState(next);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void portalService
          .fetchDashboardSummary()
          .then((next) => {
            if (!cancelled) setState(next);
          })
          .catch(() => {});
      }
    }, 5000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [isAuthenticated, user?.id]);

  const replaceProject = useCallback((updated: Project) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.some((p) => p.id === updated.id)
        ? prev.projects.map((p) => (p.id === updated.id ? updated : p))
        : [updated, ...prev.projects],
    }));
  }, []);

  const replaceConversation = useCallback((updated: ProjectConversation) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.some(
        (c) => c.projectId === updated.projectId,
      )
        ? prev.conversations.map((c) =>
            c.projectId === updated.projectId ? updated : c,
          )
        : [updated, ...prev.conversations],
    }));
  }, []);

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

  const createProject = useCallback(
    async (input: CreateProjectInput): Promise<Project> => {
      const created = await portalService.createProject(input);
      replaceProject(created);
      await refreshPortal();
      return created;
    },
    [replaceProject, refreshPortal],
  );

  const approveOrRejectRequirement = useCallback(
    async (
      projectId: string,
      requirementId: string,
      decision: Exclude<ApprovalStatus, 'Pending Review'>,
      feedbackNote?: string,
    ) => {
      const updated = await portalService.decideRequirement(
        projectId,
        requirementId,
        decision,
        feedbackNote,
      );
      replaceProject(updated);
      void refreshPortal();
    },
    [replaceProject, refreshPortal],
  );

  const approveOrRejectDeliverable = useCallback(
    async (
      projectId: string,
      deliverableId: string,
      decision: Exclude<ApprovalStatus, 'Pending Review'>,
      feedbackNote?: string,
    ) => {
      const updated = await portalService.decideDeliverable(
        projectId,
        deliverableId,
        decision,
        feedbackNote,
      );
      replaceProject(updated);
      void refreshPortal();
    },
    [replaceProject, refreshPortal],
  );

  const submitRequest = useCallback(
    async (
      projectId: string,
      input: {
        type: RequestType;
        title: string;
        description: string;
        priority: PriorityLevel;
        affectedArea: string;
      },
    ) => {
      const updated = await portalService.submitRequest(projectId, input);
      replaceProject(updated);
      void refreshPortal();
    },
    [replaceProject, refreshPortal],
  );

  const sendMessage = useCallback(
    async (
      projectId: string,
      payload: {
        kind: 'text' | 'voice';
        content: string;
        audioBlob?: Blob;
        durationSeconds?: number;
        waveformBars?: number[];
        label?: string;
        isSimulation?: boolean;
      },
    ) => {
      const updated =
        payload.kind === 'voice'
          ? await portalService.sendVoiceMessage(projectId, {
              audioBlob: payload.audioBlob,
              durationSeconds: payload.durationSeconds ?? 5,
              waveformBars: payload.waveformBars ?? [35, 60, 80, 50, 70, 45],
              label: payload.label ?? 'Voice Message',
              isSimulation: Boolean(payload.isSimulation),
            })
          : await portalService.sendTextMessage(projectId, payload.content);
      replaceConversation(updated);
      void refreshPortal();
    },
    [replaceConversation, refreshPortal],
  );

  const markConversationRead = useCallback(
    async (projectId: string) => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.projectId === projectId ? { ...c, unreadCount: 0 } : c,
        ),
      }));
      const updated = await portalService.markConversationRead(projectId);
      replaceConversation(updated);
    },
    [replaceConversation],
  );

  const markNotificationRead = useCallback(async (notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n,
      ),
    }));
    await portalService.markNotificationRead(notificationId);
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    await portalService.markAllNotificationsRead();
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
      isLoading,
      unreadNotificationCount,
      unreadInboxCount,
      totalPendingApprovals,
      refreshPortal,
      getProjectById,
      getConversationByProjectId,
      createProject,
      approveOrRejectRequirement,
      approveOrRejectDeliverable,
      submitRequest,
      sendMessage,
      markConversationRead,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      state,
      isLoading,
      unreadNotificationCount,
      unreadInboxCount,
      totalPendingApprovals,
      refreshPortal,
      getProjectById,
      getConversationByProjectId,
      createProject,
      approveOrRejectRequirement,
      approveOrRejectDeliverable,
      submitRequest,
      sendMessage,
      markConversationRead,
      markNotificationRead,
      markAllNotificationsRead,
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
