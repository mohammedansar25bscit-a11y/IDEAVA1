import { AppLayout } from '@/components/layout';
import { APP_CONFIG } from '@/config/app';
import { useDocumentTitle } from '@/hooks';
import { HomePage } from '@/pages';

export default function App() {
  useDocumentTitle(`${APP_CONFIG.name} — Workspace`);

  return (
    <AppLayout>
      <HomePage />
    </AppLayout>
  );
}
