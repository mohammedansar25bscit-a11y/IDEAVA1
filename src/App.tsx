import { AppLayout } from '@/components/layout';
import { APP_CONFIG } from '@/config/app';
import { useAuth, useDocumentTitle } from '@/hooks';
import { HomePage, LoginPage } from '@/pages';

export default function App() {
  const { user, isAuthenticated, login, logout } = useAuth();

  useDocumentTitle(
    isAuthenticated
      ? `${APP_CONFIG.name} — Workspace`
      : `${APP_CONFIG.name} — Sign In`
  );

  if (!isAuthenticated) {
    return <LoginPage onLogin={login} />;
  }

  return (
    <AppLayout user={user} onLogout={logout}>
      <HomePage />
    </AppLayout>
  );
}
