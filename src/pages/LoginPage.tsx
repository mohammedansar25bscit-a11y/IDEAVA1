import { useEffect, useState, type FormEvent } from 'react';
import { APP_CONFIG } from '@/config/app';
import { DEMO_CREDENTIALS } from '@/services';
import type { AuthResult, LoginCredentials } from '@/types';

interface LoginPageProps {
  onLogin: (credentials: LoginCredentials) => Promise<AuthResult>;
  onSwitchToSignup: () => void;
  onSwitchToForgot: () => void;
}

export function LoginPage({ onLogin, onSwitchToSignup, onSwitchToForgot }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!lockedUntil) {
      setSecondsLeft(0);
      return;
    }

    const tick = () => {
      const remaining = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        setLockedUntil(null);
        setError(null);
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [lockedUntil]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || secondsLeft > 0) return;

    setError(null);
    setSubmitting(true);

    try {
      const result = await onLogin({ email, password, remember });
      if (!result.ok) {
        setError(result.error ?? 'Unable to sign in. Please try again.');
        if (result.lockedUntil) {
          setLockedUntil(result.lockedUntil);
        }
      }
    } catch {
      setError('Authentication failed in this browser context.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoCredentials() {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setError(null);
  }

  const isLocked = secondsLeft > 0;

  return (
    <div className="app-shell">
      <div className="scene-backdrop" aria-hidden="true">
        <div className="scene-orb scene-orb--primary" />
        <div className="scene-orb scene-orb--cyan" />
        <div className="scene-orb scene-orb--violet" />
        <div className="scene-grid" />
      </div>

      <main className="auth-shell">
        <section className="auth-grid">
          <div className="auth-showcase">
            <div className="app-brand-group">
              <span className="app-brand-mark" aria-hidden="true">I</span>
              <span className="app-brand">{APP_CONFIG.name}</span>
            </div>

            <h1 className="auth-headline">
              Sign in to your <span className="text-gradient">creative space.</span>
            </h1>
            <p className="auth-subcopy">
              Protected client-side session management with PBKDF2-SHA256 hashing,
              constant-time verification, and brute-force lockout protection.
            </p>

            <ul className="auth-highlights" aria-label="Security highlights">
              <li>
                <span className="auth-dot auth-dot--cyan" aria-hidden="true" />
                PBKDF2-SHA256 salted password derivation (100k iterations)
              </li>
              <li>
                <span className="auth-dot auth-dot--violet" aria-hidden="true" />
                Expiring session tokens (8h session / 7d remembered)
              </li>
              <li>
                <span className="auth-dot auth-dot--rose" aria-hidden="true" />
                Automatic 60s lockout after 5 failed attempts
              </li>
            </ul>
          </div>

          <div className="auth-card glass-panel">
            <div className="auth-card-header">
              <span className="hero-eyebrow">Secure Access · Phase 04</span>
              <h2 className="auth-card-title">Welcome back</h2>
              <p className="auth-card-subtitle">
                Enter your email and password to unlock {APP_CONFIG.name}.
              </p>
            </div>

            {error ? (
              <div className="auth-alert" role="alert">
                {isLocked ? `Too many attempts. Try again in ${secondsLeft}s.` : error}
              </div>
            ) : null}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label className="field-label" htmlFor="login-email">
                  Email address
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className="field-input"
                  placeholder="you@ideava.app"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting || isLocked}
                  required
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="login-password">
                  Password
                </label>
                <div className="field-password-wrap">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="field-input field-input--password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={submitting || isLocked}
                    required
                  />
                  <button
                    type="button"
                    className="field-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="auth-options">
                <label className="auth-remember">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    disabled={submitting}
                  />
                  <span>Keep me signed in (7 days)</span>
                </label>
                <button
                  type="button"
                  className="auth-link auth-forgot-link"
                  onClick={onSwitchToForgot}
                  disabled={submitting}
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                className="btn-3d btn-3d--primary auth-submit"
                disabled={submitting || isLocked}
              >
                {submitting
                  ? 'Verifying...'
                  : isLocked
                    ? `Locked (${secondsLeft}s)`
                    : 'Sign In'}
              </button>
            </form>

            <div className="auth-demo">
              <div className="auth-demo-info">
                <span className="auth-demo-label mono-label">Demo Account</span>
                <span className="auth-demo-creds mono-label">
                  {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
                </span>
              </div>
              <button
                type="button"
                className="btn-3d btn-3d--ghost auth-demo-btn"
                onClick={fillDemoCredentials}
                disabled={submitting || isLocked}
              >
                Fill
              </button>
            </div>
            <p className="auth-switch">
              New to {APP_CONFIG.name}?{' '}
              <button
                type="button"
                className="auth-link"
                onClick={onSwitchToSignup}
                disabled={submitting}
              >
                Create an account
              </button>
            </p>
            <p className="auth-note">
              Client-side demo authentication — no backend server connected yet.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
