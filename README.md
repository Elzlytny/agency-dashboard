# Vektor Studio — Software Agency Client Dashboard

A standalone, dark-tech client-facing portal for an AI-powered software engineering agency. Clients interact with the agency as one unified organization—tracking software projects, reviewing requirements and deliverables, approving milestones, logging bugs or change requests, and communicating directly with their assigned Business Analyst.

> **Prototype Notice:** This repository contains the frontend application only. Authentication, project state mutations, file downloads, notifications, and voice interactions are locally simulated with mock data and `localStorage` persistence so the UI can be verified end to end prior to backend integration.

---

## Main Features

- **Authentication Screen (`/login`)**
  - Client sign-in form with inline validation, password visibility toggle, "Remember me" session persistence (`localStorage` vs `sessionStorage`), loading states, and a simulated Forgot Password flow.
- **Main Dashboard (`/dashboard`)**
  - Personalized client overview with portfolio KPIs, projects awaiting client approval, active projects list, overall delivery progress visualization, upcoming milestone roadmap, agency notifications, and recent activity feed.
- **My Projects (`/projects`)**
  - Searchable and status-filterable portfolio view (`All`, `In Progress`, `Awaiting Approval`, `Completed`, `On Hold`) displaying project code, phase, timeline, progress percentage, next milestone, and last activity.
- **Dedicated Project Workspace (`/projects/:projectId/*`)**
  - **Overview:** Project summary, completion metrics, active sprint progress, upcoming milestone, and recent updates.
  - **Requirements:** Searchable requirements catalog with category and approval-status filters, priorities, and clear visual distinction between approved and pending scope.
  - **Progress:** Chronological milestone timeline, sprint progress bar, client-facing deliverable tasks, and agency updates.
  - **Approvals:** Actionable sign-off queue for pending requirements and deliverables with **Approve** and **Request Changes** (feedback modal) workflows plus decision history.
  - **Deliverables:** Versioned deliverable packages with metadata and simulated client-side file downloads.
  - **Requests & Revisions:** Validated submission form for Bug Reports, Change Requests, and Minor Revisions alongside a filterable history list.
- **Agency Conversation & Voice Prototype (`/projects/:projectId/conversation`)**
  - Business Analyst messaging thread with message timestamps, status indicators (`sent`, `delivered`, `read`), distinct agency/client styling, and unread state tracking.
  - **Voice Message (Prototype):** Browser `MediaRecorder` audio capture (with permission-denied and unsupported-browser handling), simulated voice clip attachment fallback, and playable waveform audio message bubbles.
  - **Live Voice Conversation (Prototype):** Dedicated call dialog displaying microphone permission state, prototype standby connection status, call timer, mute/unmute toggle, and end-call cleanup—without fake AI responses.
- **Agency Inbox (`/inbox`)**
  - Centralized cross-project communications view with unread indicators, status filtering, message previews, and direct navigation into each project's Agency Conversation.
- **Responsive Application Shell**
  - Collapsible desktop sidebar, mobile slide-over navigation drawer, contextual project sub-navigation, quick project switcher, notification center popover, user profile menu, and toast feedback.

---

## Technology Stack

- **Framework:** React 19 + TypeScript
- **Routing:** React Router v7
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 + CSS Design System Tokens (`src/styles/tokens.css`)
- **Icons:** Lucide React

---

## Project Structure

```text
agency-dashboard/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .gitignore
└── src/
    ├── components/
    │   └── ui/             # Reusable primitives (Button, Card, Modal, Badge, ProgressBar, BrandMark, EmptyState)
    ├── config/
    │   └── brand.ts        # Centralized agency branding configuration
    ├── context/
    │   ├── AuthContext.tsx # Simulated session state
    │   ├── PortalContext.tsx # Client workspace state & actions
    │   └── ToastContext.tsx  # Global toast notifications
    ├── data/
    │   └── mockData.ts     # Realistic client, project, deliverable, and thread seed data
    ├── features/
    │   ├── conversation/   # Agency Conversation, VoiceMessageBubble, LiveVoiceModal
    │   └── project/        # Overview, Requirements, Progress, Approvals, Deliverables, Requests tabs
    ├── layouts/
    │   ├── AppShell.tsx            # Sidebar, header, notification center, profile menu
    │   └── ProjectWorkspaceLayout.tsx # Contextual project header & section tabs
    ├── pages/
    │   ├── LoginPage.tsx
    │   ├── DashboardPage.tsx
    │   ├── ProjectsPage.tsx
    │   └── InboxPage.tsx
    ├── services/
    │   ├── authService.ts   # Local auth simulation
    │   ├── portalService.ts # Data persistence & state transition abstraction
    │   └── voiceService.ts  # Browser MediaRecorder helpers & VoiceProviderAdapter boundary
    ├── styles/
    │   ├── tokens.css      # Color, spacing, typography, border, and shadow tokens
    │   └── global.css      # Tailwind v4 import and base styles
    ├── types/
    │   └── domain.ts       # Strong TypeScript domain models
    └── utils/
        ├── download.ts     # Simulated deliverable package download helper
        └── formatters.ts   # Relative timestamps, dates, and duration formatting
```

---

## Getting Started

### Prerequisites

- Node.js 20+ (tested on Node v22)
- npm 10+

### Installation

```bash
git clone <repository-url>
cd agency-dashboard
npm install
```

### Development Commands

```bash
# Start local development server (http://localhost:5173)
npm run dev

# Run TypeScript typechecking
npm run typecheck
```

### Production Build

```bash
# Typecheck and build optimized production bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```

---

## Prototype Limitations & Backend Integration Notes

- **Mocked Data & Persistence:** All projects, requirements, milestones, deliverables, requests, notifications, and conversations originate in `src/data/mockData.ts` and persist in browser `localStorage` under `vektor_portal_state_v1`. You can restore the initial state anytime from the user profile menu (**Reset Prototype Data**).
- **Simulated Authentication:** `src/services/authService.ts` validates email/password format locally and stores a mock session. Replace `signIn`, `requestPasswordReset`, and `getStoredSession` with OAuth2/JWT API calls when connecting the backend.
- **Service Abstraction:** UI components never read raw `localStorage` directly; all mutations flow through `src/services/portalService.ts` and `PortalContext.tsx`, enabling straightforward replacement with REST or GraphQL endpoints.
- **Voice Prototype Boundary:** `src/services/voiceService.ts` defines a `LiveVoiceProviderAdapter` interface and handles real browser `getUserMedia` / `MediaRecorder` checks locally. Recorded audio is held in memory as object URLs for the current session, and no real-time voice/AI provider is connected yet.
- **Simulated File Downloads:** Deliverable downloads generate a client-side summary text file via `Blob` URLs (`src/utils/download.ts`) until signed object-storage URLs are provided by the backend.
