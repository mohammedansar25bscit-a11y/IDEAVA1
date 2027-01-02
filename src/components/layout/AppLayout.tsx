import type { ReactNode } from 'react';
import { APP_CONFIG } from '@/config/app';
import type { AuthUser } from '@/types';

export type WorkspaceView = 'dashboard' | 'overview';

interface AppLayoutProps {
  user?: AuthUser | null;
  activeView?: WorkspaceView;
  onNavigate?: (view: WorkspaceView) => void;
  onLogout?: () => void;
  children: ReactNode;
}

export function AppLayout({
  user,
  activeView = 'dashboard',
  onNavigate,
  onLogout,
  children,
}: AppLayoutProps) {
  const userInitial = user?.name.charAt(0).toUpperCase() ?? '';

  return (
    <div className="app-shell">
      <div className="scene-backdrop" aria-hidden="true">
        <div className="scene-orb scene-orb--primary" />
        <div className="scene-orb scene-orb--cyan" />
        <div className="scene-orb scene-orb--violet" />
        <div className="scene-grid" />
      </div>

      <header className="app-header">
        <div className="app-header-inner glass-panel">
          <div className="app-brand-group">
            <span className="app-brand-mark" aria-hidden="true">I</span>
            <span className="app-brand">{APP_CONFIG.name}</span>
          </div>

          <nav className="app-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`app-nav-pill${activeView === 'dashboard' ? ' app-nav-pill--active' : ''}`}
              onClick={() => onNavigate?.('dashboard')}
            >
              Dashboard
            </button>
            <button
              type="button"
              className={`app-nav-pill${activeView === 'overview' ? ' app-nav-pill--active' : ''}`}
              onClick={() => onNavigate?.('overview')}
            >
              Overview
            </button>
          </nav>

          <div className="app-header-actions">
            {user ? (
              <div className="user-pill" title={user.email}>
                <span className="user-avatar" aria-hidden="true">{userInitial}</span>
                <span className="user-email mono-label">{user.email}</span>
              </div>
            ) : (
              <span className="app-badge">v{APP_CONFIG.version}</span>
            )}
            {onLogout ? (
              <button
                type="button"
                className="btn-3d btn-3d--ghost btn-signout"
                onClick={onLogout}
              >
                Sign out
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        <div className="app-footer-inner glass-panel">
          <span className="footer-status">
            <span className="status-dot" aria-hidden="true" />
            {APP_CONFIG.name} Studio Ready
          </span>
          <span className="mono-label">Phase 07 — Interactive Dashboard</span>
        </div>
      </footer>
    </div>
  );
}
