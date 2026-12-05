export type ProjectStatus =
  | 'In Progress'
  | 'Awaiting Approval'
  | 'Completed'
  | 'On Hold';

export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type ApprovalStatus =
  | 'Approved'
  | 'Pending Review'
  | 'Changes Requested';

export type RequirementCategory =
  | 'Core Feature'
  | 'Security'
  | 'Integration'
  | 'UX / UI'
  | 'Performance';

export type RequestType =
  | 'Bug Report'
  | 'Change Request'
  | 'Minor Revision'
  | 'New Feature'
  | 'General Question';

export type RequestStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Scheduled'
  | 'Resolved';

export type DeliverableType =
  | 'UI/UX Prototype'
  | 'Architecture Spec'
  | 'Staging Build'
  | 'QA Verification Report'
  | 'API Documentation'
  | 'Release Bundle';

export type ConversationStatus = 'Active' | 'Awaiting Client' | 'Resolved';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export type MessageKind = 'text' | 'voice';

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  role: string;
  company: string;
  avatarInitials: string;
}

export interface ProjectRequirement {
  id: string;
  code: string;
  title: string;
  description: string;
  category: RequirementCategory;
  priority: PriorityLevel;
  status: ApprovalStatus;
  updatedAt: string;
  feedbackNote?: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  targetDate: string;
  status: 'Completed' | 'In Progress' | 'Upcoming';
  completionPercent: number;
  summary: string;
}

export interface ProjectTaskItem {
  id: string;
  title: string;
  milestoneId: string;
  status: 'Completed' | 'In Progress' | 'Pending';
  dueDate: string;
}

export interface ProjectDeliverable {
  id: string;
  name: string;
  fileName: string;
  type: DeliverableType;
  version: string;
  submittedAt: string;
  fileSize: string;
  status: ApprovalStatus;
  summary: string;
  feedbackNote?: string;
}

export interface ClientRequestItem {
  id: string;
  type: RequestType;
  title: string;
  description: string;
  priority: PriorityLevel;
  affectedArea: string;
  status: RequestStatus;
  submittedAt: string;
  agencyNote?: string;
}

export interface ProjectUpdateEntry {
  id: string;
  title: string;
  summary: string;
  timestamp: string;
  category: 'Milestone' | 'Deliverable' | 'Sprint' | 'Review';
}

export interface ActiveSprint {
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  progress: number;
  completedItems: number;
  totalItems: number;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  shortDescription: string;
  fullSummary: string;
  status: ProjectStatus;
  progress: number;
  currentPhase: string;
  timelineLabel: string;
  startDate: string;
  targetCompletionDate: string;
  lastActivityAt: string;
  nextMilestone: string;
  nextMilestoneDate: string;
  nextClientAction: string;
  activeSprint: ActiveSprint;
  requirements: ProjectRequirement[];
  milestones: ProjectMilestone[];
  tasks: ProjectTaskItem[];
  deliverables: ProjectDeliverable[];
  requests: ClientRequestItem[];
  updates: ProjectUpdateEntry[];
}

export interface VoiceAttachment {
  id: string;
  durationSeconds: number;
  mimeType: string;
  audioUrl?: string;
  waveformBars: number[];
  isPrototypeSample: boolean;
  label: string;
}

export interface ConversationMessage {
  id: string;
  projectId: string;
  sender: 'client' | 'agency';
  senderName: string;
  kind: MessageKind;
  content: string;
  timestamp: string;
  status: MessageStatus;
  voiceAttachment?: VoiceAttachment;
}

export interface ProjectConversation {
  projectId: string;
  projectName: string;
  projectCode: string;
  status: ConversationStatus;
  unreadCount: number;
  lastMessagePreview: string;
  lastUpdatedAt: string;
  messages: ConversationMessage[];
}

export interface AgencyNotification {
  id: string;
  title: string;
  description: string;
  projectId: string;
  projectName: string;
  targetRoute: string;
  timestamp: string;
  read: boolean;
  severity: 'info' | 'action' | 'success' | 'alert';
}

export interface ActivityEvent {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  detail: string;
  timestamp: string;
  kind: 'approval' | 'deliverable' | 'message' | 'request' | 'milestone';
}

export interface PortalState {
  user: ClientUser;
  projects: Project[];
  conversations: ProjectConversation[];
  notifications: AgencyNotification[];
  activities: ActivityEvent[];
}
