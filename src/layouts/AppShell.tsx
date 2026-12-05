import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileBox,
  FolderKanban,
  GitPullRequest,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MessageSquare,
  RotateCcw,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { BrandMark } from '../components/ui/BrandMark';
import { Badge, getProjectStatusTone } from '../components/ui/StatusBadge';
import { AGENCY_BRAND } from '../config/brand';
import { useAuth } from '../context/AuthContext';
import { usePortal } from '../context/PortalContext';
import { useToast } from '../context/ToastContext';
import { formatRelativeTime } from '../utils/formatters';

interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
  badge?: number;
}

export function AppShell() {
  const { user, signOut } = useAuth();
  const {
    state,
    unreadNotificationCount,
    unreadInboxCount,
    getProjectById,
    getConversationByProjectId,
    markNotificationRead,
    markAllNotificationsRead,
    resetPrototypeData,
  } = usePortal();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { projectId } = useParams();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);

  const activeProject = getProjectById(projectId);
  const activeConversation = getConversationByProjectId(projectId);

  useEffect(() => {
    setMobileNavOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        notifRef.current &&
        !notifRef.current.contains(e.target as Node)
      ) {
        setNotificationsOpen(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const mainNavItems: NavItem[] = [
    {
      label: 'Dashboard',
      to: '/dashboard',
      icon: <LayoutDashboard className="h-4 w-4 shrink-0" />,
    },
    {
      label: 'My Projects',
      to: '/projects',
      icon: <FolderKanban className="h-4 w-4 shrink-0" />,
    },
    {
      label: 'Agency Inbox',
      to: '/inbox',
      icon: <Inbox className="h-4 w-4 shrink-0" />,
      badge: unreadInboxCount > 0 ? unreadInboxCount : undefined,
    },
  ];

  const pendingProjectApprovals = activeProject
    ? activeProject.requirements.filter((r) => r.status === 'Pending Review')
        .length +
      activeProject.deliverables.filter((d) => d.status === 'Pending Review')
        .length
    : 0;

  const projectNavItems: NavItem[] = activeProject
    ? [
        {
          label: 'Overview',
          to: `/projects/${activeProject.id}/overview`,
          icon: <LayoutDashboard className="h-4 w-4 shrink-0" />,
        },
        {
          label: 'Requirements',
          to: `/projects/${activeProject.id}/requirements`,
          icon: <ListChecks className="h-4 w-4 shrink-0" />,
        },
        {
          label: 'Progress',
          to: `/projects/${activeProject.id}/progress`,
          icon: <TrendingUp className="h-4 w-4 shrink-0" />,
        },
        {
          label: 'Approvals',
          to: `/projects/${activeProject.id}/approvals`,
          icon: <ClipboardCheck className="h-4 w-4 shrink-0" />,
          badge:
            pendingProjectApprovals > 0 ? pendingProjectApprovals : undefined,
        },
        {
          label: 'Deliverables',
          to: `/projects/${activeProject.id}/deliverables`,
          icon: <FileBox className="h-4 w-4 shrink-0" />,
        },
        {
          label: 'Requests & Revisions',
          to: `/projects/${activeProject.id}/requests`,
          icon: <GitPullRequest className="h-4 w-4 shrink-0" />,
        },
        {
          label: 'Agency Conversation',
          to: `/projects/${activeProject.id}/conversation`,
          icon: <MessageSquare className="h-4 w-4 shrink-0" />,
          badge:
            activeConversation && activeConversation.unreadCount > 0
              ? activeConversation.unreadCount
              : undefined,
        },
      ]
    : [];

  const pageContextTitle = activeProject
    ? activeProject.name
    : location.pathname.startsWith('/projects')
      ? 'My Projects'
      : location.pathname.startsWith('/inbox')
        ? 'Agency Inbox'
        : 'Client Overview';

  const handleSignOut = () => {
    signOut();
    showToast({
      title: 'Signed out',
      description: 'Your client portal session has been closed.',
      variant: 'info',
    });
    navigate('/login');
  };

  const handleResetDemo = () => {
    resetPrototypeData();
    setProfileOpen(false);
    showToast({
      title: 'Prototype data reset',
      description: 'Restored initial projects, approvals, and messages.',
      variant: 'info',
    });
  };

  const renderSidebarContent = (isMobile: boolean) => {
    const collapsed = !isMobile && sidebarCollapsed;

    return (
      <div className="flex h-full flex-col bg-[var(--bg-base)] border-r border-[var(--border-subtle)]">
        {/* Brand Header */}
        <div
          className={`flex h-[var(--header-height)] items-center justify-between gap-1.5 border-b border-[var(--border-subtle)] ${
            collapsed ? 'px-2' : 'px-3.5'
          }`}
        >
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="min-w-0 flex-1 text-left focus-ring rounded-[var(--radius-md)]"
          >
            <BrandMark
              compact={collapsed}
              subtitle={collapsed ? undefined : AGENCY_BRAND.portalLabel}
            />
          </button>
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="shrink-0 rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="shrink-0 rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] focus-ring"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            {!collapsed && (
              <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-subtle)]">
                Workspace
              </p>
            )}
            <nav className="space-y-1" aria-label="Primary navigation">
              {mainNavItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/projects' && Boolean(activeProject)}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-[var(--radius-md)] px-2.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)] border border-[var(--border-accent)]'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] border border-transparent'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {item.icon}
                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </span>
                  {!collapsed && item.badge !== undefined && (
                    <span className="font-mono-num rounded px-1.5 py-0.5 text-[11px] font-semibold bg-[var(--bg-surface-elevated)] text-[var(--accent-secondary)] border border-[var(--border-cyan)]">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>

          {activeProject && (
            <div className="border-t border-[var(--border-subtle)] pt-4">
              {!collapsed ? (
                <div className="mb-2.5 px-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                      {activeProject.code}
                    </span>
                    <Badge
                      label={activeProject.status}
                      tone={getProjectStatusTone(activeProject.status)}
                    />
                  </div>
                  <p className="mt-1 truncate text-xs font-semibold text-[var(--text-primary)]">
                    {activeProject.name}
                  </p>
                </div>
              ) : (
                <div className="mb-2 flex justify-center">
                  <span
                    className="font-mono-num rounded bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-secondary)] border border-[var(--border-subtle)]"
                    title={activeProject.name}
                  >
                    {activeProject.code.split('-')[0]}
                  </span>
                </div>
              )}

              <nav className="space-y-1" aria-label="Project navigation">
                {projectNavItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-[var(--radius-md)] px-2.5 py-2 text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-default)]'
                          : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] border border-transparent'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {item.icon}
                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {!collapsed && item.badge !== undefined && (
                      <span className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>
          )}
        </div>

        {/* Agency Footer */}
        <div className="border-t border-[var(--border-subtle)] p-3">
          {!collapsed ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  Delivery Desk Online
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Direct Business Analyst channel active across your projects.
              </p>
            </div>
          ) : (
            <div
              className="flex justify-center py-1"
              title="Delivery Desk Online"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)]" />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block shrink-0 overflow-hidden transition-[width] duration-200"
        style={{
          width: sidebarCollapsed
            ? 'var(--sidebar-collapsed-width)'
            : 'var(--sidebar-width)',
        }}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex h-[var(--header-height)] shrink-0 items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span>{user?.company ?? 'Client Portal'}</span>
                <span>/</span>
                <span className="truncate font-medium text-[var(--text-primary)]">
                  {pageContextTitle}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Quick Project Switcher */}
            <div className="hidden md:block">
              <select
                aria-label="Quick switch project"
                value={activeProject?.id ?? ''}
                onChange={(e) => {
                  const id = e.target.value;
                  if (id) navigate(`/projects/${id}/overview`);
                }}
                className="h-8 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-secondary)] focus-ring cursor-pointer"
              >
                <option value="" disabled>
                  Jump to project…
                </option>
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Notification Center */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)] focus-ring cursor-pointer"
                aria-label="Open notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadNotificationCount > 0 && (
                  <span className="font-mono-num absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-primary)] px-1 text-[10px] font-bold text-[var(--text-inverse)]">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] shadow-[var(--shadow-lg)] z-30">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                        Notifications
                      </h3>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {unreadNotificationCount} unread agency updates
                      </p>
                    </div>
                    {unreadNotificationCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-secondary)] hover:underline cursor-pointer"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                    {state.notifications.map((notif) => (
                      <button
                        key={notif.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(notif.id);
                          setNotificationsOpen(false);
                          navigate(notif.targetRoute);
                        }}
                        className={`w-full px-4 py-3 text-left transition-colors hover:bg-[var(--bg-surface-hover)] cursor-pointer ${
                          notif.read ? 'opacity-70' : 'bg-[var(--bg-surface)]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                            {!notif.read && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
                            )}
                            {notif.title}
                          </span>
                          <span className="font-mono-num text-[10px] text-[var(--text-subtle)] shrink-0">
                            {formatRelativeTime(notif.timestamp)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          {notif.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Menu */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-left hover:bg-[var(--bg-surface-elevated)] focus-ring cursor-pointer"
                aria-label="Open profile menu"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded bg-[var(--accent-secondary-muted)] text-[11px] font-bold text-[var(--accent-secondary)] border border-[var(--border-cyan)]">
                  {user?.avatarInitials ?? 'CL'}
                </span>
                <span className="hidden sm:block text-xs font-medium text-[var(--text-primary)]">
                  {user?.name ?? 'Client User'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] p-1.5 shadow-[var(--shadow-lg)] z-30">
                  <div className="border-b border-[var(--border-subtle)] px-3 py-2.5">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {user?.name}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {user?.email}
                    </p>
                    <p className="mt-1 text-[10px] uppercase tracking-wider text-[var(--accent-secondary)]">
                      {user?.role} • {user?.company}
                    </p>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={handleResetDemo}
                      className="flex w-full items-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      Reset Prototype Data
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-xs text-[var(--status-danger)] hover:bg-[var(--status-danger-muted)] cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 overflow-y-auto bg-[var(--bg-canvas)] px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
