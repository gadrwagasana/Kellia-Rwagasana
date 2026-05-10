import { useSavedIds } from '../../listings';
import { useAuth } from '../hooks/useAuth';

export function DashboardPage() {
  const { data: saved = [] } = useSavedIds();
  const { logout } = useAuth();

  return (
    <main className="dashboard-page">
      <section className="dashboard-panel">
        <p className="listings-page__eyebrow">Private dashboard</p>
        <h1>Welcome back</h1>
        <p>You have {saved.length} saved listings in this Airbnb clone.</p>
        <button type="button" onClick={logout}>
          Log out
        </button>
      </section>
    </main>
  );
}
