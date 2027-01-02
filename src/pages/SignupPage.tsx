import { useMemo, useState, type FormEvent } from 'react';
import { APP_CONFIG } from '@/config/app';
import { validatePasswordStrength } from '@/services';
import type { AuthResult, RegisterInput } from '@/types';

interface SignupPageProps {
  onRegister: (input: RegisterInput) => Promise<AuthResult>;
  onSwitchToLogin: () => void;
}

type FieldErrors = NonNullable<AuthResult['fieldErrors']>;

export function SignupPage({ onRegister, onSwitchToLogin }: SignupPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const strength = useMemo(() => validatePasswordStrength(password), [password]);

  function clearFieldError(field: keyof FieldErrors) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const result = await onRegister({
        name,
        email,
        password,
        confirmPassword,
        remember,
      });

      if (!result.ok) {
        setError(result.error ?? 'Unable to create account.');
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
      }
    } catch {
      setError('Registration failed in this browser context.');
    } finally {
      setSubmitting(false);
    }
  }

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
              Create your <span className="text-gradient">workspace account.</span>
            </h1>
            <p className="auth-subcopy">
              Start building in {APP_CONFIG.name} with validated registration, real-time
              password strength feedback, and salted Web Crypto hashing.
            </p>

            <ul className="auth-highlights" aria-label="Registration highlights">
              <li>
                <span className="auth-dot auth-dot--cyan" aria-hidden="true" />
                Live email, password, and match validation
              </li>
              <li>
                <span className="auth-dot auth-dot--violet" aria-hidden="true" />
                Passwords hashed locally — never saved as plaintext
              </li>
              <li>
                <span className="auth-dot auth-dot--rose" aria-hidden="true" />
                Duplicate email protection across local accounts
              </li>
            </ul>
          </div>

          <div className="auth-card glass-panel">
            <div className="auth-card-header">
              <span className="hero-eyebrow">New Account · Phase 05</span>
              <h2 className="auth-card-title">Get started</h2>
              <p className="auth-card-subtitle">
                Fill in your details below to join {APP_CONFIG.name}.
              </p>
            </div>

            {error ? (
              <div className="auth-alert" role="alert">
                {error}
              </div>
            ) : null}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label className="field-label" htmlFor="signup-name">
                  Full name
                </label>
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  className={`field-input${fieldErrors.name ? ' field-input--error' : ''}`}
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError('name');
                  }}
                  disabled={submitting}
                  required
                />
                {fieldErrors.name ? <span className="field-error">{fieldErrors.name}</span> : null}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="signup-email">
                  Email address
                </label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className={`field-input${fieldErrors.email ? ' field-input--error' : ''}`}
                  placeholder="you@ideava.app"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  disabled={submitting}
                  required
                />
                {fieldErrors.email ? <span className="field-error">{fieldErrors.email}</span> : null}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="signup-password">
                  Password
                </label>
                <div className="field-password-wrap">
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`field-input field-input--password${fieldErrors.password ? ' field-input--error' : ''}`}
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFieldError('password');
                    }}
                    disabled={submitting}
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

                {password.length > 0 ? (
                  <div className="strength-box" aria-live="polite">
                    <div className="strength-bars">
                      {[1, 2, 3, 4].map((level) => (
                        <span
                          key={level}
                          className={`strength-bar${
                            strength.score >= level ? ` strength-bar--lvl-${strength.score}` : ''
                          }`}
                        />
                      ))}
                    </div>
                    <div className="strength-meta">
                      <span className="mono-label">{strength.label}</span>
                      <span className="strength-rules">
                        <span className={strength.checks.minLength ? 'rule-ok' : ''}>8+</span>
                        <span className={strength.checks.hasUpper ? 'rule-ok' : ''}>A–Z</span>
                        <span className={strength.checks.hasLower ? 'rule-ok' : ''}>a–z</span>
                        <span className={strength.checks.hasNumber ? 'rule-ok' : ''}>0–9</span>
                        <span className={strength.checks.hasSymbol ? 'rule-ok' : ''}>!@#</span>
                      </span>
                    </div>
                  </div>
                ) : null}

                {fieldErrors.password ? (
                  <span className="field-error">{fieldErrors.password}</span>
                ) : null}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="signup-confirm">
                  Confirm password
                </label>
                <input
                  id="signup-confirm"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`field-input${fieldErrors.confirmPassword ? ' field-input--error' : ''}`}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearFieldError('confirmPassword');
                  }}
                  disabled={submitting}
                  required
                />
                {fieldErrors.confirmPassword ? (
                  <span className="field-error">{fieldErrors.confirmPassword}</span>
                ) : null}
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
              </div>

              <button
                type="submit"
                className="btn-3d btn-3d--primary auth-submit"
                disabled={submitting}
              >
                {submitting ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account?{' '}
              <button
                type="button"
                className="auth-link"
                onClick={onSwitchToLogin}
                disabled={submitting}
              >
                Sign in
              </button>
            </p>
            <p className="auth-note">
              Client-side demo registration — accounts stay in this browser.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
