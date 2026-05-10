import numeral from 'numeral';
import { Link } from 'react-router-dom';
import { Spinner } from '../../../shared/components/Spinner';
import { useAdminStats, useBanUser } from '../hooks/useAdmin';

export function AdminDashboard() {
  const statsQuery = useAdminStats();
  const banUser = useBanUser();

  if (statsQuery.isLoading) return <Spinner />;

  return (
    <main className="resource-page">
      <header className="resource-header">
        <div>
          <p className="listings-page__eyebrow">Admin</p>
          <h1>Admin dashboard</h1>
        </div>
        <div className="action-row">
          <Link to="/admin/moderation">Moderation</Link>
          <Link to="/admin/bookings">All bookings</Link>
        </div>
      </header>
      <section className="stats-grid">
        <article>Users: {statsQuery.data?.totalUsers ?? 0}</article>
        <article>Listings: {statsQuery.data?.totalListings ?? 0}</article>
        <article>Bookings: {statsQuery.data?.totalBookings ?? 0}</article>
        <article>Revenue: {numeral(statsQuery.data?.totalRevenue ?? 0).format('$0,0')}</article>
      </section>
      <button
        type="button"
        onClick={() => {
          if (window.confirm('Ban demo user and remove related content?')) banUser.mutate(2);
        }}
      >
        Ban User
      </button>
    </main>
  );
}
