# Vektor Studio — Client Portal

A clean, client-friendly web portal for a software engineering agency, designed so clients with zero technical background can follow project progress, review designs and previews, approve next steps, request changes in plain language, and talk directly with their Business Analyst.

> **Interactive Preview Notice:** This repository contains the standalone frontend application. Sign-in, project state updates, sample file downloads, notifications, and voice call previews are locally simulated with mock data and `localStorage` persistence (`vektor_portal_state_v2`) prior to backend integration.

---

## Key Features & Simplified Client Experience

- **Simple 3-Item Main Navigation**
  - **Home (`/dashboard`):** Answers what is happening with your projects, how much progress has been made, whether the agency needs your approval, and how to contact your team—with upcoming important dates and plain-language agency updates.
  - **My Projects (`/projects`):** Searchable and status-filterable portfolio (`All`, `In Progress`, `Needs Your Approval`, `Completed`, `Paused`) displaying plain-English descriptions, current focus, progress, and next important dates.
  - **Messages (`/inbox`):** Centralized project message threads with unread indicators, friendly status labels, message previews, and one-click entry into any project's conversation.
- **Streamlined Project Workspace (`/projects/:projectId/*`)**
  - **Overview:** Project summary, what the agency is working on right now, what's completed, what's coming next, whether any client action is needed, and an expandable **"What We're Building For You"** category summary (progressive disclosure).
  - **Project Updates:** Natural-language chronological updates, visual project journey stages, and an expandable current step checklist.
  - **Files & Results:** Plain-language file cards (designs, project plans, previews, user guides, launch files) with clear versions and simulated file downloads.
  - **Requests:** Simple natural-language **"Tell Us What You Need"** form with optional topic selection (`Request a Change`, `Something Isn't Working`, `New Idea`, `Ask a Question`) and expandable optional urgency/screen details.
  - **Needs Your Approval:** Conditionally shown in project navigation only when items await client review, offering clear **Approve** and **Request Changes** actions plus an expandable history of earlier decisions.
  - **Messages & Voice Preview:** Business Analyst chat thread with timestamps, delivery status, browser `MediaRecorder` voice notes (with sample clip fallback and denied-microphone handling), and a local Voice Call preview dialog.
- **Authentication (`/login`)**
  - Locally simulated sign-in with email/password validation, password visibility toggle, "Keep me signed in" persistence, demo account shortcut, and simulated Forgot Password flow.
- **Responsive Shell & Accessibility**
  - Collapsible desktop sidebar, mobile slide-over drawer, quick project switcher, notification center popover, user profile menu (**Reset Sample Data** / **Sign Out**), and toast notifications.

---

## Technology Stack

- **Framework:** React 19 + TypeScript
- **Routing:** React Router v7 (preserving `/dashboard`, `/projects`, `/inbox`, and all `/projects/:projectId/*` sub-routes plus friendly aliases `/home`, `/messages`, `/updates`, `/files`, `/what-were-building`)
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
    │   └── ui/             # Button, Card, Modal, Badge + plain-label helpers, ProgressBar, BrandMark, EmptyState
    ├── config/
    │   └── brand.ts        # Centralized agency branding configuration
    ├── context/
    │   ├── AuthContext.tsx # Simulated session state
    │   ├── PortalContext.tsx # Client workspace state & actions
    │   └── ToastContext.tsx  # Global toast notifications
    ├── data/
    │   └── mockData.ts     # Plain-language sample projects, updates, files, and conversations
    ├── features/
    │   ├── conversation/   # Messages thread, VoiceMessageBubble, LiveVoiceModal
    │   └── project/        # Overview, Project Updates, Files & Results, Requests, Approvals, What We're Building
    ├── layouts/
    │   ├── AppShell.tsx            # 3-item sidebar, header, notification center, profile menu
    │   └── ProjectWorkspaceLayout.tsx # Project header, approval banner, and simplified section tabs
    ├── pages/
    │   ├── LoginPage.tsx
    │   ├── DashboardPage.tsx
    │   ├── ProjectsPage.tsx
    │   └── InboxPage.tsx
    ├── services/
    │   ├── authService.ts   # Local auth simulation
    │   ├── portalService.ts # Data persistence & state transition abstraction
    │   └── voiceService.ts  # Browser MediaRecorder helpers & LiveVoiceProviderAdapter boundary
    ├── styles/
    │   ├── tokens.css      # Color, spacing, typography, border, and shadow tokens
    │   └── global.css      # Tailwind v4 import and base styles
    ├── types/
    │   └── domain.ts       # Strong TypeScript domain models
    └── utils/
        ├── download.ts     # Simulated sample file download helper
        └── formatters.ts   # Relative timestamps, dates, and duration formatting
```

---

## Getting Started

### Prerequisites

- Node.js 20+ (tested on Node v22)
- npm 10+

### Installation

```bash
git clone https://github.com/Elzlytny/agency-dashboard.git
cd agency-dashboard
npm install
```

### Development & Verification Commands

```bash
# Start local development server (http://localhost:5173)
npm run dev

# Run TypeScript typechecking
npm run typecheck

# Build optimized production bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```

---

## Prototype Limitations & Backend Integration Notes

- **Mocked Data & Persistence:** Sample projects, updates, files, requests, notifications, and conversations live in `src/data/mockData.ts` and persist in browser `localStorage` under `vektor_portal_state_v2`. Use **Reset Sample Data** in the profile menu to restore defaults.
- **Simulated Authentication:** `src/services/authService.ts` validates credentials locally without a backend server.
- **Service Abstraction:** All workspace reads and mutations flow through `src/services/portalService.ts` and `PortalContext.tsx` for clean future API integration.
- **Voice Preview Boundary:** `src/services/voiceService.ts` uses browser `getUserMedia` / `MediaRecorder` locally and defines `LiveVoiceProviderAdapter` for future WebRTC/voice-provider integration; no live calling server or real-time AI voice service is connected.
