import { useState } from 'react';
import { AppLayout } from '@/components/layout';
import { APP_CONFIG } from '@/config/app';
import { useAuth, useDocumentTitle } from '@/hooks';
import { HomePage, LoginPage, SignupPage } from '@/pages';

type AuthView = 'login' | 'signup';

export default function App() {
  const { user, isAuthenticated, login, register, logout } = useAuth();
  const [authView, setAuthView] = useState<AuthView>('login');

  useDocumentTitle(
    isAuthenticated
      ? `${APP_CONFIG.name} — Workspace`
      : authView === 'signup'
        ? `${APP_CONFIG.name} — Create Account`
        : `${APP_CONFIG.name} — Sign In`
  );

  if (!isAuthenticated) {
    return authView === 'signup' ? (
      <SignupPage
        onRegister={register}
        onSwitchToLogin={() => setAuthView('login')}
      />
    ) : (
      <LoginPage
        onLogin={login}
        onSwitchToSignup={() => setAuthView('signup')}
      />
    );
  }

  return (
    <AppLayout user={user} onLogout={logout}>
      <HomePage />
    </AppLayout>
  );
}
