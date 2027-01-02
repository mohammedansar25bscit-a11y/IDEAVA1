import { useState, type ReactNode } from 'react';
import { APP_CONFIG } from '@/config/app';
import { WORKSPACE_NAV_ITEMS, type WorkspaceView } from '@/constants/routes';
import type { AuthUser } from '@/types';
import { BottomNav } from './BottomNav';
import { NavIcon } from './NavIcon';
import { Sidebar } from './Sidebar';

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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentNav = WORKSPACE_NAV_ITEMS.find((item) => item.id === activeView);
  const userInitial = user?.name.charAt(0).toUpperCase() ?? '';

  function handleNavigate(view: WorkspaceView) {
    onNavigate?.(view);
    setMobileMenuOpen(false);
  }

  return (
    <div className="app-shell">
      <div className="scene-backdrop" aria-hidden="true">
        <div className="scene-orb scene-orb--primary" />
        <div className="scene-orb scene-orb--cyan" />
        <div className="scene-orb scene-orb--violet" />
        <div className="scene-grid" />
      </div>

      <div className={`workspace-frame${sidebarCollapsed ? ' workspace-frame--collapsed' : ''}`}>
        <Sidebar
          activeView={activeView}
          collapsed={sidebarCollapsed}
          mobileOpen={mobileMenuOpen}
          user={user}
          onNavigate={handleNavigate}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onLogout={onLogout}
        />

        <div className="workspace-content">
          <header className="app-header">
            <div className="app-header-inner glass-panel">
              <div className="app-header-left">
                <button
                  type="button"
                  className="sidebar-icon-btn mobile-menu-btn"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                >
                  <NavIcon name="menu" />
                </button>
                <div className="header-title-group">
                  <span className="header-kicker mono-label">{APP_CONFIG.name}</span>
                  <span className="header-page-title">{currentNav?.label ?? 'Workspace'}</span>
                </div>
              </div>

              <div className="app-header-actions">
                {user ? (
                  <button
                    type="button"
                    className="user-pill user-pill-btn"
                    title={user.email}
                    onClick={() => handleNavigate('profile')}
                  >
                    {user.avatarDataUrl ? (
                      <img src={user.avatarDataUrl} alt="" className="user-avatar user-avatar-img" />
                    ) : (
                      <span className="user-avatar" aria-hidden="true">{userInitial}</span>
                    )}
                    <span className="user-email mono-label">{user.email}</span>
                  </button>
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
              <span className="mono-label">Phase 14 — Smart Search &amp; Filters</span>
            </div>
          </footer>
        </div>
      </div>

      <BottomNav
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenMenu={() => setMobileMenuOpen(true)}
      />
    </div>
  );
}
