import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import loginAutoHero from '../../assets/images/login_auto_hero_1798223765104.jpg';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import type { PageId } from '../../lib/types';

interface CinematicAuthViewProps {
  variant: 'customer' | 'admin' | 'rfq';
  onNavigate: (page: PageId) => void;
  onSuccess?: () => void;
  embeddedOnHome?: boolean;
  onExploreWebsite?: () => void;
}

interface AuthProvidersStatus {
  googleConfigured: boolean;
  googleRedirectUri?: string;
  smtpConfigured: boolean;
  adminEnvConfigured: boolean;
  adminClaimed: boolean;
}

type AuthMode = 'login' | 'register' | 'forgot' | 'reset' | 'claim_admin';

const OPTIONAL_AUTH_VIDEO_URL: string =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_AUTH_VIDEO_URL === 'string' &&
    import.meta.env.VITE_AUTH_VIDEO_URL.trim()) ||
  '';

const REMEMBER_EMAIL_KEY = 'dew_remembered_email';

const HERO_SLIDES = [
  {
    line1: 'Precision Turned. Export Ready.',
    line2: 'Built in Pune.',
    sub: 'From CNC turning and 4-axis VMC job work to custom automotive components,\ntrack every RFQ and drawing seamlessly across devices.',
  },
  {
    line1: 'CAD Drawings. Fast Quotes.',
    line2: 'Zero Guesswork.',
    sub: 'Upload STEP, IGES, DXF, DWG, or PDF specifications privately and review\nissued commercial quotations straight inside your portal.',
  },
  {
    line1: 'Batch Control. Live Stages.',
    line2: 'On-Time Dispatch.',
    sub: 'Follow material procurement, machining, quality inspection, and dispatch\nmilestones directly from Desai Engineering Works.',
  },
] as const;

export default function CinematicAuthView({
  variant,
  onNavigate,
  onSuccess,
  embeddedOnHome = false,
  onExploreWebsite,
}: CinematicAuthViewProps) {
  const { login, applySession, register, claimAdmin } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [providers, setProviders] = useState<AuthProvidersStatus | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);

  const [form, setForm] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    password: '',
    code: '',
    newPassword: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Restore remembered email only (never password)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_EMAIL_KEY);
      if (saved) {
        setForm((prev) => ({ ...prev, email: saved }));
        setRememberMe(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    apiRequest<AuthProvidersStatus>('/api/auth/providers')
      .then((res) => {
        setProviders(res);
        if (variant === 'admin' && !res.adminEnvConfigured && !res.adminClaimed) {
          setMode('claim_admin');
        }
      })
      .catch(() => {
        // Leave providers null; email login remains usable
      });
  }, [variant]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && legalDoc) {
        setLegalDoc(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [legalDoc]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        try {
          if (rememberMe && form.email.trim()) {
            localStorage.setItem(REMEMBER_EMAIL_KEY, form.email.trim());
          } else {
            localStorage.removeItem(REMEMBER_EMAIL_KEY);
          }
        } catch {
          // Ignore storage error
        }
        const logged = await login(form.email, form.password);
        if (variant === 'admin' && logged.role !== 'admin') {
          setError('Signed in, but this account does not have administrator privileges.');
          return;
        }
        if (logged.role === 'admin') {
          onNavigate('admin');
          return;
        }
        onSuccess?.();
      } else if (mode === 'register') {
        await register({
          name: form.name,
          company: form.company,
          email: form.email,
          phone: form.phone,
          password: form.password,
        });
        onSuccess?.();
      } else if (mode === 'claim_admin') {
        await claimAdmin(form.email, form.password);
        onSuccess?.();
      } else if (mode === 'forgot') {
        const res = await apiRequest<{ message: string; smtpConfigured: boolean }>(
          '/api/auth/forgot-password',
          {
            method: 'POST',
            body: JSON.stringify({ email: form.email }),
          }
        );
        setNotice(
          res.smtpConfigured
            ? res.message
            : `${res.message} Outgoing SMTP is not yet configured in this runtime, so the recovery message is recorded in the Admin email log.`
        );
        setMode('reset');
      } else if (mode === 'reset') {
        const res = await apiRequest<{ reset: boolean; message: string }>(
          '/api/auth/reset-password',
          {
            method: 'POST',
            body: JSON.stringify({
              email: form.email,
              code: form.code,
              newPassword: form.newPassword,
            }),
          }
        );
        setNotice(res.message);
        setMode('login');
        setForm((prev) => ({ ...prev, code: '', newPassword: '', password: '' }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const handleOAuthMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as
        | { type?: string; token?: string; user?: Parameters<typeof applySession>[1]; error?: string }
        | null;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'dew-google-auth' && data.token && data.user) {
        setBusy(false);
        setError(null);
        setNotice(null);
        applySession(data.token, data.user);
        onSuccess?.();
      } else if (data.type === 'dew-google-auth-error') {
        setBusy(false);
        setNotice(null);
        setError(data.error || 'Google Sign-In failed. Please try again.');
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, [applySession, onSuccess]);

  const handleGoogleClick = () => {
    setError(null);
    setNotice(null);
    if (!providers?.googleConfigured) {
      setNotice(
        'Google Sign-In requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your server environment. Use email and password sign-in above.'
      );
      return;
    }

    if (providers.googleRedirectUri) {
      try {
        const expectedOrigin = new URL(providers.googleRedirectUri).origin;
        if (window.location.origin !== expectedOrigin) {
          setError(
            `Google Sign-In must be started from ${expectedOrigin} (currently on ${window.location.origin}). Open ${expectedOrigin} and try again.`
          );
          return;
        }
      } catch {
        // Let backend validate redirect URI
      }
    }

    const width = 520;
    const height = 640;
    const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
    const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
    const popup = window.open(
      '/api/auth/google',
      'dew_google_oauth',
      `width=${width},height=${height},left=${left},top=${top},popup=yes,resizable=yes,scrollbars=yes`
    );

    if (!popup) {
      setError('Popup was blocked by your browser. Please allow popups for this site and try again.');
      return;
    }

    popup.focus();
  };

  const slide = HERO_SLIDES[activeSlide];

  const heading =
    mode === 'claim_admin'
      ? 'Admin Setup'
      : mode === 'register'
        ? 'Create Account'
        : mode === 'forgot'
          ? 'Forgot Password?'
          : mode === 'reset'
            ? 'Reset Password'
            : 'Welcome Back!';

  const cardSub =
    mode === 'claim_admin'
      ? 'Set your one-time administrator credentials to unlock the dashboard.'
      : mode === 'register'
        ? 'Register to upload CAD drawings, submit RFQs, and track orders.'
        : mode === 'forgot'
          ? 'Enter your account email to receive a 6-digit recovery code.'
          : mode === 'reset'
            ? 'Enter the 6-digit code and choose a new password (min 8 chars).'
            : variant === 'admin'
              ? 'Log in to manage products, RFQs, drawings, and customer reviews.'
              : variant === 'rfq'
                ? 'Log in to upload drawings and submit quotation requests with ease.'
                : 'Log in to track your RFQs, quotations, and production orders.';

  const submitLabel = busy
    ? 'Please wait...'
    : mode === 'claim_admin'
      ? 'Set Admin Credentials'
      : mode === 'register'
        ? 'Create Account'
        : mode === 'forgot'
          ? 'Send Recovery Code'
          : mode === 'reset'
            ? 'Update Password'
            : 'Login';

  const variantBadge =
    mode === 'claim_admin'
      ? 'First-Run Admin Setup'
      : variant === 'admin'
        ? 'Admin Console'
        : variant === 'rfq'
          ? 'RFQ Portal Access'
          : null;

  return (
    <div className="dew-login-theme">
      {/* Full-bleed golden-hour automobile motion image */}
      <img
        src={loginAutoHero}
        alt=""
        aria-hidden="true"
        className="dl-bg-motion"
      />

      {/* Optional custom automobile MP4 loop if VITE_AUTH_VIDEO_URL is configured */}
      {OPTIONAL_AUTH_VIDEO_URL && (
        <video
          className={`dl-video ${videoReady ? 'is-ready' : ''}`}
          src={OPTIONAL_AUTH_VIDEO_URL}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onCanPlay={() => setVideoReady(true)}
          onLoadedData={() => setVideoReady(true)}
        />
      )}

      {/* Readability shades: left, top, warm bottom */}
      <div className="dl-scrim" aria-hidden="true" />

      {/* Left Hero Column */}
      <section className="dl-hero" aria-label="Desai Engineering Works highlights">
        <div className="dl-topbar dl-anim-top">
          <button
            type="button"
            className="dl-brand"
            onClick={() => (embeddedOnHome && onExploreWebsite ? onExploreWebsite() : onNavigate('home'))}
            aria-label="Desai Engineering Works Home"
          >
            <img
              src="/dew-logo.svg"
              alt="Desai Engineering Works Logo"
              className="dl-original-logo"
            />
            <span className="dl-brand-text">Desai Engineering Works</span>
          </button>

          <button
            type="button"
            className="dl-back-link"
            onClick={() => (embeddedOnHome && onExploreWebsite ? onExploreWebsite() : onNavigate('home'))}
          >
            {embeddedOnHome ? '↓ Explore Website' : '← Back to Website'}
          </button>
        </div>

        <div className="dl-pitch">
          <h1 className="dl-headline" key={`h-${activeSlide}`}>
            <span className="dl-line-clip">
              <span className="dl-line-inner dl-anim-line-1">{slide.line1}</span>
            </span>
            <span className="dl-line-clip">
              <span className="dl-line-inner dl-anim-line-2">{slide.line2}</span>
            </span>
          </h1>

          <p className="dl-subline dl-anim-sub" key={`s-${activeSlide}`}>
            {slide.sub.split('\n').map((line, i) => (
              <React.Fragment key={i}>
                {i > 0 && <br />}
                {line}
              </React.Fragment>
            ))}
          </p>

          <div className="dl-dots dl-anim-dots" role="tablist" aria-label="Highlight slides">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.line1}
                type="button"
                role="tab"
                aria-selected={activeSlide === idx}
                aria-label={`Slide ${idx + 1}: ${s.line1}`}
                className={`dl-dot ${activeSlide === idx ? 'is-active' : ''}`}
                onClick={() => setActiveSlide(idx)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Right White Log-In Card */}
      <aside className="dl-card-wrap dl-anim-card" aria-label="Account sign in">
        <div className="dl-card">
          <div className="dl-form-shell">
            {variantBadge && (
              <div className="dl-admin-badge dl-stagger" style={{ '--d': 0 } as React.CSSProperties}>
                {variantBadge}
              </div>
            )}

            <h2 className="dl-heading dl-stagger" style={{ '--d': 0 } as React.CSSProperties}>
              {heading}
            </h2>
            <p className="dl-card-sub dl-stagger" style={{ '--d': 1 } as React.CSSProperties}>
              {cardSub}
            </p>

            <form onSubmit={handleSubmit} noValidate className="dl-form">
              {mode === 'register' && (
                <>
                  <div className="dl-field dl-stagger" style={{ '--d': 2 } as React.CSSProperties}>
                    <label className="dl-label" htmlFor="dl-name">
                      Full Name
                    </label>
                    <input
                      id="dl-name"
                      required
                      type="text"
                      placeholder="Input your full name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="dl-input"
                    />
                  </div>
                  <div className="dl-field-row dl-stagger" style={{ '--d': 2.5 } as React.CSSProperties}>
                    <div className="dl-field">
                      <label className="dl-label" htmlFor="dl-company">
                        Company
                      </label>
                      <input
                        id="dl-company"
                        type="text"
                        placeholder="Company name"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        className="dl-input"
                      />
                    </div>
                    <div className="dl-field">
                      <label className="dl-label" htmlFor="dl-phone">
                        Phone
                      </label>
                      <input
                        id="dl-phone"
                        type="tel"
                        placeholder="Phone number"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="dl-input"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="dl-field dl-stagger" style={{ '--d': 2 } as React.CSSProperties}>
                <label className="dl-label" htmlFor="dl-email">
                  Email
                </label>
                <input
                  id="dl-email"
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="Input your email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="dl-input"
                />
              </div>

              {(mode === 'login' || mode === 'register' || mode === 'claim_admin') && (
                <div className="dl-field dl-stagger" style={{ '--d': 3 } as React.CSSProperties}>
                  <label className="dl-label" htmlFor="dl-password">
                    Password
                  </label>
                  <div className="dl-input-wrap">
                    <input
                      id="dl-password"
                      required
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      placeholder={
                        mode === 'register' || mode === 'claim_admin'
                          ? 'Min 8 characters'
                          : 'Input your password'
                      }
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="dl-input has-toggle"
                    />
                    <button
                      type="button"
                      className="dl-eye-btn"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
                        <circle cx="12" cy="12" r="2.8" />
                        {showPassword && <line x1="4" y1="20" x2="20" y2="4" />}
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {mode === 'reset' && (
                <>
                  <div className="dl-field dl-stagger" style={{ '--d': 3 } as React.CSSProperties}>
                    <label className="dl-label" htmlFor="dl-code">
                      Recovery Code
                    </label>
                    <input
                      id="dl-code"
                      required
                      type="text"
                      inputMode="numeric"
                      placeholder="6-digit recovery code"
                      value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value })}
                      className="dl-input"
                    />
                  </div>
                  <div className="dl-field dl-stagger" style={{ '--d': 3.5 } as React.CSSProperties}>
                    <label className="dl-label" htmlFor="dl-new-password">
                      New Password
                    </label>
                    <div className="dl-input-wrap">
                      <input
                        id="dl-new-password"
                        required
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="Min 8 characters"
                        value={form.newPassword}
                        onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                        className="dl-input has-toggle"
                      />
                      <button
                        type="button"
                        className="dl-eye-btn"
                        onClick={() => setShowNewPassword((v) => !v)}
                        aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                        aria-pressed={showNewPassword}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
                          <circle cx="12" cy="12" r="2.8" />
                          {showNewPassword && <line x1="4" y1="20" x2="20" y2="4" />}
                        </svg>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {mode === 'login' && (
                <div className="dl-options-row dl-stagger" style={{ '--d': 4 } as React.CSSProperties}>
                  <label className="dl-remember">
                    <input
                      type="checkbox"
                      className="dl-checkbox-input"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span className="dl-checkbox-box" aria-hidden="true">
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 8.5 6.5 12 13 4.5" />
                      </svg>
                    </span>
                    <span>Remember Me</span>
                  </label>

                  {variant !== 'admin' && (
                    <button
                      type="button"
                      className="dl-amber-link"
                      onClick={() => switchMode('forgot')}
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
              )}

              {error && (
                <div role="alert" className="dl-alert dl-alert-err">
                  {error}
                </div>
              )}
              {notice && (
                <div role="status" className="dl-alert dl-alert-info">
                  {notice}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="dl-btn-login dl-stagger"
                style={{ '--d': 5 } as React.CSSProperties}
              >
                {submitLabel}
              </button>
            </form>

            {variant !== 'admin' && mode === 'login' && (
              <>
                <div className="dl-divider dl-stagger" style={{ '--d': 6 } as React.CSSProperties}>
                  Or continue with:
                </div>

                <button
                  type="button"
                  className="dl-btn-google dl-stagger"
                  style={{ '--d': 7 } as React.CSSProperties}
                  onClick={handleGoogleClick}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
                    />
                  </svg>
                  Continue with Google
                </button>
              </>
            )}

            <div className="dl-card-footer dl-stagger" style={{ '--d': 8 } as React.CSSProperties}>
              {variant === 'admin' ? (
                mode === 'claim_admin' ? (
                  <span>
                    One-time setup locks immediately once saved. Or set{' '}
                    <strong>ADMIN_EMAIL</strong> / <strong>ADMIN_PASSWORD</strong> on the server.
                  </span>
                ) : (
                  <span>
                    Customer account?{' '}
                    <button
                      type="button"
                      className="dl-amber-link"
                      onClick={() => onNavigate('portal')}
                    >
                      Go to Customer Portal
                    </button>
                  </span>
                )
              ) : mode === 'login' ? (
                <div className="flex flex-col items-center gap-1.5">
                  <span>
                    Don&apos;t have an account?{' '}
                    <button
                      type="button"
                      className="dl-amber-link"
                      onClick={() => switchMode('register')}
                    >
                      Sign up here
                    </button>
                  </span>
                  <span className="text-[12px] text-[#5F636B]">
                    Authorized staff?{' '}
                    <button
                      type="button"
                      className="dl-amber-link"
                      onClick={() => onNavigate('admin')}
                    >
                      Admin Sign-In
                    </button>
                  </span>
                </div>
              ) : (
                <span>
                  Already have an account?{' '}
                  <button
                    type="button"
                    className="dl-amber-link"
                    onClick={() => switchMode('login')}
                  >
                    Sign in
                  </button>
                </span>
              )}
            </div>

            <div className="dl-legal-mini dl-stagger" style={{ '--d': 8.5 } as React.CSSProperties}>
              By continuing, you accept our{' '}
              <button type="button" onClick={() => setLegalDoc('privacy')}>
                Privacy Notice
              </button>{' '}
              and{' '}
              <button type="button" onClick={() => setLegalDoc('terms')}>
                Service Contract
              </button>
              .
            </div>
          </div>
        </div>
      </aside>

      {/* Privacy Notice / Service Contract Modal */}
      {legalDoc && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLegalDoc(null);
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 text-black shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E4E7] pb-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#000]">
                {legalDoc === 'privacy' ? 'Privacy Notice' : 'Service Contract'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                aria-label="Close dialog"
                className="p-1 text-[#5F636B] hover:text-black bg-transparent border-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {legalDoc === 'privacy' ? (
              <p className="text-sm text-[#5F636B] leading-relaxed">
                Desai Engineering Works collects account details, RFQ specifications, and uploaded CAD drawings solely to evaluate manufacturing feasibility, prepare quotations, and manage production orders. Drawings are stored privately outside public static directories and are accessible only to you and authorized administrators. Passwords are stored exclusively as salted scrypt hashes.
              </p>
            ) : (
              <p className="text-sm text-[#5F636B] leading-relaxed">
                Quotations issued through this portal are subject to final drawing verification, material availability, and Pune jurisdiction. Customer accounts are responsible for maintaining credential confidentiality. Reviews submitted through the portal are published only after manual verification by Desai Engineering Works administration.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
