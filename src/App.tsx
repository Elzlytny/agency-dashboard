import type { ReactNode } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PortalProvider } from './context/PortalContext';
import { ToastProvider } from './context/ToastContext';
import { AgencyConversationTab } from './features/conversation/AgencyConversationTab';
import { ProjectApprovalsTab } from './features/project/ProjectApprovalsTab';
import { ProjectDeliverablesTab } from './features/project/ProjectDeliverablesTab';
import { ProjectOverviewTab } from './features/project/ProjectOverviewTab';
import { ProjectProgressTab } from './features/project/ProjectProgressTab';
import { ProjectRequestsTab } from './features/project/ProjectRequestsTab';
import { ProjectRequirementsTab } from './features/project/ProjectRequirementsTab';
import { AppShell } from './layouts/AppShell';
import { ProjectWorkspaceLayout } from './layouts/ProjectWorkspaceLayout';
import { DashboardPage } from './pages/DashboardPage';
import { InboxPage } from './pages/InboxPage';
import { LoginPage } from './pages/LoginPage';
import { ProjectsPage } from './pages/ProjectsPage';

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, isCheckingSession } = useAuth();
  if (isCheckingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-xs text-[var(--text-muted)]">
        Loading your workspace…
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <PortalProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              <Route
                element={
                  <RequireAuth>
                    <AppShell />
                  </RequireAuth>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/home" element={<Navigate to="/dashboard" replace />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/inbox" element={<InboxPage />} />
                <Route path="/messages" element={<Navigate to="/inbox" replace />} />

                <Route
                  path="/projects/:projectId"
                  element={<ProjectWorkspaceLayout />}
                >
                  <Route index element={<Navigate to="overview" replace />} />
                  <Route path="overview" element={<ProjectOverviewTab />} />
                  <Route
                    path="requirements"
                    element={<ProjectRequirementsTab />}
                  />
                  <Route
                    path="what-were-building"
                    element={<ProjectRequirementsTab />}
                  />
                  <Route path="progress" element={<ProjectProgressTab />} />
                  <Route path="updates" element={<ProjectProgressTab />} />
                  <Route path="approvals" element={<ProjectApprovalsTab />} />
                  <Route
                    path="deliverables"
                    element={<ProjectDeliverablesTab />}
                  />
                  <Route path="files" element={<ProjectDeliverablesTab />} />
                  <Route path="requests" element={<ProjectRequestsTab />} />
                  <Route
                    path="conversation"
                    element={<AgencyConversationTab />}
                  />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </PortalProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
