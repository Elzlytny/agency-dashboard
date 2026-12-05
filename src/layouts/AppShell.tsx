import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  RotateCcw,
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
import {
  Badge,
  getProjectStatusLabel,
  getProjectStatusTone,
} from '../components/ui/StatusBadge';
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

  useEffect(() => {
    setMobileNavOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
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
      label: 'Home',
      to: '/dashboard',
      icon: <Home className="h-4 w-4 shrink-0" />,
    },
    {
      label: 'My Projects',
      to: '/projects',
      icon: <FolderKanban className="h-4 w-4 shrink-0" />,
    },
    {
      label: 'Messages',
      to: '/inbox',
      icon: <MessageSquare className="h-4 w-4 shrink-0" />,
      badge: unreadInboxCount > 0 ? unreadInboxCount : undefined,
    },
  ];

  const pageContextTitle = activeProject
    ? activeProject.name
    : location.pathname.startsWith('/projects')
      ? 'My Projects'
      : location.pathname.startsWith('/inbox')
        ? 'Messages'
        : 'Home';

  const handleSignOut = () => {
    signOut();
    showToast({
      title: 'Signed out',
      description: 'You have signed out safely.',
      variant: 'info',
    });
    navigate('/login');
  };

  const handleResetDemo = () => {
    resetPrototypeData();
    setProfileOpen(false);
    showToast({
      title: 'Sample data restored',
      description: 'Projects, approvals, and messages were reset to default.',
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

        {/* Simplified 3-Item Primary Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <nav className="space-y-1" aria-label="Primary navigation">
            {mainNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/projects' && Boolean(activeProject)}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)] border border-[var(--border-accent)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] border border-transparent'
                  }`
                }
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {item.icon}
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge !== undefined && (
                  <span className="font-mono-num rounded px-1.5 py-0.5 text-[11px] font-semibold bg-[var(--bg-surface-elevated)] text-[var(--accent-secondary)] border border-[var(--border-cyan)]">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Compact Contextual Project Summary when inside a project */}
          {activeProject && !collapsed && (
            <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Open Project
                </span>
                <Badge
                  label={getProjectStatusLabel(activeProject.status)}
                  tone={getProjectStatusTone(activeProject.status)}
                />
              </div>
              <p className="text-xs font-semibold text-[var(--text-primary)] leading-snug">
                {activeProject.name}
              </p>
              <button
                type="button"
                onClick={() =>
                  navigate(`/projects/${activeProject.id}/conversation`)
                }
                className="w-full rounded-[var(--radius-md)] border border-[var(--border-cyan)] bg-[var(--accent-secondary-muted)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent-secondary)] hover:bg-[rgba(34,211,238,0.18)] transition-colors cursor-pointer"
              >
                Message About This Project
              </button>
            </div>
          )}
        </div>

        {/* Friendly Agency Support Footer */}
        <div className="border-t border-[var(--border-subtle)] p-3">
          {!collapsed ? (
            <button
              type="button"
              onClick={() => navigate('/inbox')}
              className="w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-left transition-colors hover:border-[var(--border-default)] cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  Your Team is Available
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Have a question? Send us a message anytime.
              </p>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/inbox')}
              className="flex w-full justify-center py-1 cursor-pointer"
              title="Messages — Your Team is Available"
              aria-label="Open messages"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)]" />
            </button>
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
                <span>{user?.company ?? 'Client Home'}</span>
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
                aria-label="Switch project"
                value={activeProject?.id ?? ''}
                onChange={(e) => {
                  const id = e.target.value;
                  if (id) navigate(`/projects/${id}/overview`);
                }}
                className="h-8 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-secondary)] focus-ring cursor-pointer"
              >
                <option value="" disabled>
                  Switch project…
                </option>
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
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
                        {unreadNotificationCount} unread update
                        {unreadNotificationCount === 1 ? '' : 's'}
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
                  {user?.name ?? 'Client'}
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
                      {user?.company}
                    </p>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={handleResetDemo}
                      className="flex w-full items-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      Reset Sample Data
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
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
