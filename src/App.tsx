import { useState } from 'react';
import { AppLayout } from '@/components/layout';
import { APP_CONFIG } from '@/config/app';
import { useAuth, useDocumentTitle } from '@/hooks';
import { ForgotPasswordPage, HomePage, LoginPage, SignupPage } from '@/pages';

type AuthView = 'login' | 'signup' | 'forgot';

const AUTH_TITLES: Record<AuthView, string> = {
  login: `${APP_CONFIG.name} — Sign In`,
  signup: `${APP_CONFIG.name} — Create Account`,
  forgot: `${APP_CONFIG.name} — Reset Password`,
};

export default function App() {
  const { user, isAuthenticated, login, register, requestReset, confirmReset, logout } = useAuth();
  const [authView, setAuthView] = useState<AuthView>('login');

  useDocumentTitle(isAuthenticated ? `${APP_CONFIG.name} — Workspace` : AUTH_TITLES[authView]);

  if (!isAuthenticated) {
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
    <AppLayout user={user} onLogout={logout}>
      <HomePage />
    </AppLayout>
  );
}
