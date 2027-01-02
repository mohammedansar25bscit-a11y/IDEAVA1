import { useState } from 'react';
import { AppLayout, type WorkspaceView } from '@/components/layout';
import { APP_CONFIG } from '@/config/app';
import { useAuth, useDocumentTitle } from '@/hooks';
import {
  CategoriesPage,
  DashboardPage,
  ForgotPasswordPage,
  HomePage,
  IdeasPage,
  LoginPage,
  ProfilePage,
  ProjectsPage,
  SignupPage,
} from '@/pages';

type AuthView = 'login' | 'signup' | 'forgot';

const AUTH_TITLES: Record<AuthView, string> = {
  login: `${APP_CONFIG.name} — Sign In`,
  signup: `${APP_CONFIG.name} — Create Account`,
  forgot: `${APP_CONFIG.name} — Reset Password`,
};

const WORKSPACE_TITLES: Record<WorkspaceView, string> = {
  dashboard: `${APP_CONFIG.name} — Dashboard`,
  projects: `${APP_CONFIG.name} — Projects`,
  ideas: `${APP_CONFIG.name} — Ideas`,
  categories: `${APP_CONFIG.name} — Categories`,
  overview: `${APP_CONFIG.name} — Overview`,
  profile: `${APP_CONFIG.name} — Profile`,
};

export default function App() {
  const { user, isAuthenticated, login, register, requestReset, confirmReset, updateUser, logout } =
    useAuth();
  const [authView, setAuthView] = useState<AuthView>('login');
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>('dashboard');

  useDocumentTitle(isAuthenticated ? WORKSPACE_TITLES[workspaceView] : AUTH_TITLES[authView]);

  if (!isAuthenticated || !user) {
    if (authView === 'signup') {
      return (
        <SignupPage
          onRegister={register}
          onSwitchToLogin={() => setAuthView('login')}
        />
      );
    }

    if (authView === 'forgot') {
      return (
        <ForgotPasswordPage
          onRequestReset={requestReset}
          onConfirmReset={confirmReset}
          onSwitchToLogin={() => setAuthView('login')}
        />
      );
    }

    return (
      <LoginPage
        onLogin={login}
        onSwitchToSignup={() => setAuthView('signup')}
        onSwitchToForgot={() => setAuthView('forgot')}
      />
    );
  }

  return (
    <AppLayout
      user={user}
      activeView={workspaceView}
      onNavigate={setWorkspaceView}
      onLogout={logout}
    >
      {workspaceView === 'dashboard' ? (
        <DashboardPage user={user} />
      ) : workspaceView === 'projects' ? (
        <ProjectsPage />
      ) : workspaceView === 'ideas' ? (
        <IdeasPage user={user} />
      ) : workspaceView === 'categories' ? (
        <CategoriesPage user={user} onOpenIdeas={() => setWorkspaceView('ideas')} />
      ) : workspaceView === 'profile' ? (
        <ProfilePage user={user} onProfileSync={updateUser} />
      ) : (
        <HomePage />
      )}
    </AppLayout>
  );
}
