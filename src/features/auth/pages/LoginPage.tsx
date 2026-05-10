import { useNavigate } from 'react-router-dom';
import { LoginForm } from '../components/LoginForm';

export function LoginPage() {
  const navigate = useNavigate();

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <p className="listings-page__eyebrow">Airbnb clone</p>
        <h1>Log in</h1>
        <LoginForm onSuccess={() => navigate('/dashboard', { replace: true })} />
      </section>
    </main>
  );
}
