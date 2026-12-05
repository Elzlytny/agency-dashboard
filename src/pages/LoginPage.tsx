import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, ArrowRight } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/ui/BrandMark';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { AGENCY_BRAND } from '../config/brand';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';

export function LoginPage() {
  const { isAuthenticated, signIn } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('elena.vance@meridianfin.io');
  const [password, setPassword] = useState('meridian-demo-2026');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn({ email, password, rememberMe });
      showToast({
        title: `Welcome back to ${AGENCY_BRAND.name}`,
        description: 'Client workspace loaded.',
        variant: 'success',
      });
      navigate('/dashboard');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to sign in. Please retry.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetLoading(true);
    try {
      await authService.requestPasswordReset(resetEmail);
      setForgotOpen(false);
      setResetEmail('');
      showToast({
        title: 'Reset instructions simulated',
        description: `If an account exists for ${resetEmail}, recovery instructions would be sent.`,
        variant: 'info',
      });
    } catch (err) {
      setResetError(
        err instanceof Error ? err.message : 'Please enter a valid email.',
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-between px-4 py-8">
      <div className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] lg:grid-cols-12">
          {/* Left Agency Context Panel */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-base)] p-8">
            <div>
              <BrandMark subtitle={AGENCY_BRAND.fullName} />
              <h1 className="mt-8 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                Transparent software delivery, unified in one workspace.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                Track sprint milestones, review requirements and builds, approve
                deliverables, and collaborate directly with your agency Business
                Analyst.
              </p>
            </div>

            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-6">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                <div>
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    Frontend Prototype Mode
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Authentication is locally simulated with realistic client
                    project data.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sign-In Form */}
          <div className="lg:col-span-7 p-6 sm:p-10">
            <div className="mb-6 lg:hidden">
              <BrandMark subtitle={AGENCY_BRAND.fullName} />
            </div>

            <div>
              <span className="font-mono-num text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-secondary)]">
                Client Access
              </span>
              <h2 className="mt-1.5 text-xl font-semibold text-[var(--text-primary)]">
                Sign in to your portal
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Enter your workspace credentials to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-[var(--radius-md)] border border-[var(--border-danger)] bg-[var(--status-danger-muted)] px-3.5 py-2.5 text-xs text-[var(--status-danger)]"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetError('');
                      setForgotOpen(true);
                    }}
                    className="text-xs font-medium text-[var(--accent-secondary)] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] pl-9 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-subtle)] hover:text-[var(--text-primary)]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[var(--border-default)] bg-[var(--bg-input)] accent-[#10f48b]"
                  />
                  Remember me on this device
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setEmail('elena.vance@meridianfin.io');
                    setPassword('meridian-demo-2026');
                    setError('');
                  }}
                  className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--accent-primary-text)] cursor-pointer"
                >
                  Use demo credentials
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full mt-2"
              >
                Sign In to Client Portal
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="mt-6 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 py-2.5 text-[11px] text-[var(--text-muted)]">
              Simulated authentication: any valid email and password (6+ chars)
              opens the Meridian Holdings workspace.
            </div>
          </div>
        </div>
      </div>

      <footer className="mx-auto mt-6 text-center text-[11px] text-[var(--text-subtle)]">
        {AGENCY_BRAND.fullName} • {AGENCY_BRAND.supportEmail} • Prototype Build
      </footer>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Client Portal Password"
        description="Enter your account email. In this frontend prototype, recovery email delivery is simulated locally."
        footer={
          <>
            <Button variant="ghost" onClick={() => setForgotOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="forgot-password-form"
              variant="primary"
              loading={resetLoading}
            >
              Send Reset Link
            </Button>
          </>
        }
      >
        <form
          id="forgot-password-form"
          onSubmit={handlePasswordReset}
          className="space-y-3"
        >
          {resetError && (
            <div className="rounded-[var(--radius-md)] border border-[var(--border-danger)] bg-[var(--status-danger-muted)] px-3 py-2 text-xs text-[var(--status-danger)]">
              {resetError}
            </div>
          )}
          <div>
            <label
              htmlFor="reset-email"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Account Email
            </label>
            <input
              id="reset-email"
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="name@company.com"
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus-ring"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
