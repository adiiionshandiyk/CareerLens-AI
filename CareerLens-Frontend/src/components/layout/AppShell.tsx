import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BrainCircuit,
  LayoutDashboard,
  FileText,
  GitCompareArrows,
  MessageSquare,
  History,
  Settings,
  Bell,
  ChevronDown,
  Menu,
  X,
  RefreshCw,
} from 'lucide-react';
import { useCareerLens } from '@/context/CareerLensContext';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/resume-analyzer', label: 'Resume Analyzer', icon: FileText },
  { to: '/job-matcher', label: 'Job Matcher', icon: GitCompareArrows },
  { to: '/interview-prep', label: 'Interview Prep', icon: MessageSquare },
  { to: '/history', label: 'Analysis History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard Overview',
  '/resume-analyzer': 'Resume Analyzer',
  '/job-matcher': 'Job Matcher',
  '/interview-prep': 'Interview Preparation',
  '/history': 'Analysis History',
  '/settings': 'Settings',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { backendStatus, refreshHealth, resume, notify } = useCareerLens();

  const currentTitle = ROUTE_TITLES[location.pathname] || 'CareerLens AI';
  const candidateName = resume?.name || resume?.candidate_name || 'Active Session';
  const initials = candidateName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const statusConfig = {
    online: { dot: 'bg-success', text: 'API Online' },
    offline: { dot: 'bg-danger', text: 'API Offline' },
    checking: { dot: 'bg-warning', text: 'Checking...' },
  }[backendStatus];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-surface-lowest border-r border-border">
      <div className="h-16 px-6 flex items-center justify-between border-b border-border shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
            <BrainCircuit className="w-4 h-4" />
          </div>
          <span className="font-headline text-base font-semibold text-foreground">
            CareerLens AI
          </span>
        </div>
        <button
          type="button"
          className="lg:hidden text-muted hover:text-foreground"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-1" aria-label="Primary">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted hover:bg-surface hover:text-foreground'
              )
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-border flex flex-col gap-3">
        <button
          type="button"
          onClick={() => void refreshHealth()}
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-low border border-border hover:border-outline transition-colors text-left"
          title="Click to re-check backend health"
        >
          <div className="flex items-center gap-2">
            <span className={cn('w-2 h-2 rounded-full', statusConfig.dot)} />
            <span className="text-xs font-medium text-foreground">{statusConfig.text}</span>
          </div>
          <RefreshCw
            className={cn(
              'w-3.5 h-3.5 text-outline',
              backendStatus === 'checking' && 'animate-spin'
            )}
          />
        </button>

        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-8 h-8 rounded-full bg-surface-high border border-border flex items-center justify-center text-primary-ink font-headline text-xs font-semibold">
            {initials || 'CL'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground truncate">{candidateName}</p>
            <p className="text-xs text-outline truncate">Candidate Workspace</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 min-h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-64 min-h-screen">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 bg-surface-lowest border-b border-border flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-surface border border-border text-foreground"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-outline">
                <span>CareerLens AI</span>
                <span>/</span>
                <span className="text-muted truncate">{currentTitle}</span>
              </div>
              <h1 className="font-headline text-base font-semibold text-foreground truncate">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 relative">
            <button
              type="button"
              onClick={() =>
                notify({
                  type: backendStatus === 'online' ? 'info' : 'error',
                  title: `Backend status: ${statusConfig.text}`,
                  message:
                    backendStatus === 'online'
                      ? 'Connected to CareerLens AI inference API.'
                      : 'Backend is unreachable. Check Settings to verify VITE_API_BASE_URL.',
                })
              }
              aria-label="Notifications"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-surface border border-border text-muted hover:text-foreground hover:bg-surface-high transition-colors"
            >
              <Bell className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              aria-label="Profile menu"
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface border border-border text-foreground hover:bg-surface-high transition-colors"
            >
              <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-headline text-xs font-semibold">
                {initials || 'CL'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-outline" />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 top-12 w-48 rounded-xl bg-surface border border-border shadow-xl py-1.5 z-30">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-surface-high"
                >
                  API Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    navigate('/resume-analyzer');
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-surface-high"
                >
                  Upload Resume
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
