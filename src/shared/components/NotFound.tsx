import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <main className="not-found-page">
      <section className="not-found-panel">
        <p className="listings-page__eyebrow">404</p>
        <h1>Page not found</h1>
        <p>The stay you are looking for may have checked out.</p>
        <Link to="/">Back to home</Link>
      </section>
    </main>
  );
}
