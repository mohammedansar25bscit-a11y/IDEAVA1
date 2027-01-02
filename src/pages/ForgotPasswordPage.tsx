import { useMemo, useState, type FormEvent } from 'react';
import { APP_CONFIG } from '@/config/app';
import { validatePasswordStrength } from '@/services';
import type { AuthResult, PasswordResetRequestResult, ResetPasswordInput } from '@/types';

interface ForgotPasswordPageProps {
  onRequestReset: (email: string) => Promise<PasswordResetRequestResult>;
  onConfirmReset: (input: ResetPasswordInput) => Promise<AuthResult>;
  onSwitchToLogin: () => void;
}

type Step = 'request' | 'reset' | 'done';
type FieldErrors = NonNullable<AuthResult['fieldErrors']>;

export function ForgotPasswordPage({
  onRequestReset,
  onConfirmReset,
  onSwitchToLogin,
}: ForgotPasswordPageProps) {
  const [step, setStep] = useState<Step>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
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

  async function handleRequestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setError(null);
    setInfoMessage(null);
    setSubmitting(true);

    try {
      const result = await onRequestReset(email);
      if (!result.ok) {
        setError(result.error ?? 'Unable to issue recovery code.');
        return;
      }

      setInfoMessage(result.message);
      setDemoCode(result.demoCode ?? null);
      setStep('reset');
    } catch {
      setError('Password recovery failed in this browser context.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const result = await onConfirmReset({
        email,
        code,
        password,
        confirmPassword,
      });

      if (!result.ok) {
        setError(result.error ?? 'Unable to reset password.');
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        return;
      }

      setDemoCode(null);
      setStep('done');
    } catch {
      setError('Password reset failed in this browser context.');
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
              Recover your <span className="text-gradient">account access.</span>
            </h1>
            <p className="auth-subcopy">
              Request a single-use 6-digit recovery code and set a strong new password.
              Codes are SHA-256 hashed and expire automatically after 10 minutes.
            </p>

            <ul className="auth-highlights" aria-label="Recovery highlights">
              <li>
                <span className="auth-dot auth-dot--cyan" aria-hidden="true" />
                Single-use 6-digit code with 10-minute expiration
              </li>
              <li>
                <span className="auth-dot auth-dot--violet" aria-hidden="true" />
                New password hashed with fresh PBKDF2-SHA256 salt
              </li>
              <li>
                <span className="auth-dot auth-dot--rose" aria-hidden="true" />
                Resets failed-login lockout automatically
              </li>
            </ul>
          </div>

          <div className="auth-card glass-panel">
            <div className="auth-card-header">
              <span className="hero-eyebrow">Recovery · Phase 06</span>
              <h2 className="auth-card-title">
                {step === 'request'
                  ? 'Forgot password'
                  : step === 'reset'
                    ? 'Reset password'
                    : 'Password updated'}
              </h2>
              <p className="auth-card-subtitle">
                {step === 'request'
                  ? 'Enter your account email to generate a 6-digit recovery code.'
                  : step === 'reset'
                    ? `Verify the recovery code for ${email.trim().toLowerCase()}.`
                    : 'Your password has been securely updated. Sign in to continue.'}
              </p>
            </div>

            {error ? (
              <div className="auth-alert" role="alert">
                {error}
              </div>
            ) : null}

            {infoMessage && step === 'reset' ? (
              <div className="auth-alert auth-alert--info" role="status">
                {infoMessage}
              </div>
            ) : null}

            {step === 'request' ? (
              <form className="auth-form" onSubmit={handleRequestCode} noValidate>
                <div className="field">
                  <label className="field-label" htmlFor="forgot-email">
                    Email address
                  </label>
                  <input
                    id="forgot-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className="field-input"
                    placeholder="you@ideava.app"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn-3d btn-3d--primary auth-submit"
                  disabled={submitting}
                >
                  {submitting ? 'Generating code...' : 'Send Recovery Code'}
                </button>
              </form>
            ) : null}

            {step === 'reset' ? (
              <>
                {demoCode ? (
                  <div className="auth-demo">
                    <div className="auth-demo-info">
                      <span className="auth-demo-label mono-label">Demo Recovery Code</span>
                      <span className="auth-demo-creds auth-reset-code mono-label">{demoCode}</span>
                    </div>
                    <button
                      type="button"
                      className="btn-3d btn-3d--ghost auth-demo-btn"
                      onClick={() => {
                        setCode(demoCode);
                        clearFieldError('code');
                      }}
                    >
                      Fill
                    </button>
                  </div>
                ) : null}

                <form className="auth-form auth-form--spaced" onSubmit={handleResetPassword} noValidate>
                  <div className="field">
                    <label className="field-label" htmlFor="reset-code">
                      6-digit recovery code
                    </label>
                    <input
                      id="reset-code"
                      name="code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      className={`field-input mono-label${fieldErrors.code ? ' field-input--error' : ''}`}
                      placeholder="123456"
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                        clearFieldError('code');
                      }}
                      disabled={submitting}
                      required
                    />
                    {fieldErrors.code ? <span className="field-error">{fieldErrors.code}</span> : null}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="reset-password">
                      New password
                    </label>
                    <div className="field-password-wrap">
                      <input
                        id="reset-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        className={`field-input field-input--password${fieldErrors.password ? ' field-input--error' : ''}`}
                        placeholder="Create a new password"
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
                    <label className="field-label" htmlFor="reset-confirm">
                      Confirm new password
                    </label>
                    <input
                      id="reset-confirm"
                      name="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`field-input${fieldErrors.confirmPassword ? ' field-input--error' : ''}`}
                      placeholder="Re-enter your new password"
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

                  <button
                    type="submit"
                    className="btn-3d btn-3d--primary auth-submit"
                    disabled={submitting}
                  >
                    {submitting ? 'Updating password...' : 'Reset Password'}
                  </button>

                  <button
                    type="button"
                    className="auth-link auth-resend"
                    onClick={() => {
                      setStep('request');
                      setError(null);
                      setFieldErrors({});
                      setInfoMessage(null);
                      setCode('');
                    }}
                    disabled={submitting}
                  >
                    Request a different code
                  </button>
                </form>
              </>
            ) : null}

            {step === 'done' ? (
              <div className="auth-form">
                <div className="auth-alert auth-alert--success" role="status">
                  Password reset complete. You can now sign in with your new password.
                </div>
                <button
                  type="button"
                  className="btn-3d btn-3d--primary auth-submit"
                  onClick={onSwitchToLogin}
                >
                  Back to Sign In
                </button>
              </div>
            ) : null}

            {step !== 'done' ? (
              <p className="auth-switch">
                Remembered your password?{' '}
                <button
                  type="button"
                  className="auth-link"
                  onClick={onSwitchToLogin}
                  disabled={submitting}
                >
                  Sign in
                </button>
              </p>
            ) : null}
            <p className="auth-note">
              Client-side demo recovery — no email server is connected yet.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
