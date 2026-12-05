import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/ui/BrandMark';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { AGENCY_BRAND } from '../config/brand';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';

export function LoginPage() {
  const { isAuthenticated, signIn, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('elena.vance@meridianfin.io');
  const [password, setPassword] = useState('meridian-demo-2026');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');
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
      if (mode === 'login') {
        await signIn({ email, password, rememberMe });
        showToast({
          title: `Welcome back to ${AGENCY_BRAND.name}`,
          description: 'Your projects are ready.',
          variant: 'success',
        });
      } else {
        await register({ name, company, email, password, rememberMe });
        showToast({
          title: 'Account created',
          description: 'Welcome! Start a project whenever you are ready.',
          variant: 'success',
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete request. Please try again.',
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
      if (resetStep === 'request') {
        const res = await authService.requestPasswordReset(resetEmail);
        if (res.devResetToken) {
          setResetTokenInput(res.devResetToken);
          setResetStep('confirm');
          showToast({
            title: 'Reset token issued',
            description: 'Enter your new password to finish resetting.',
            variant: 'info',
          });
        } else {
          setForgotOpen(false);
          showToast({
            title: 'Reset instructions sent',
            description: `If an account exists for ${resetEmail}, check your inbox.`,
            variant: 'info',
          });
        }
      } else {
        await authService.resetPassword(resetTokenInput, newPasswordInput);
        setForgotOpen(false);
        setResetStep('request');
        setResetTokenInput('');
        setNewPasswordInput('');
        showToast({
          title: 'Password updated',
          description: 'You can now sign in with your new password.',
          variant: 'success',
        });
      }
    } catch (err) {
      setResetError(
        err instanceof Error ? err.message : 'Unable to reset password.',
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
                Your software projects, clear and simple.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                Share your idea, review designs and previews, approve next
                steps, and talk directly with your dedicated agency analyst.
              </p>
            </div>

            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-6">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                <div>
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    Private Client Workspace
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Your projects, files, and conversations are securely stored
                    and isolated to your company account.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sign-In / Sign-Up Form */}
          <div className="lg:col-span-7 p-6 sm:p-10">
            <div className="mb-6 lg:hidden">
              <BrandMark subtitle={AGENCY_BRAND.fullName} />
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <span className="font-mono-num text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-secondary)]">
                  Client Access
                </span>
                <h2 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">
                  {mode === 'login'
                    ? 'Sign in to your account'
                    : 'Create your client account'}
                </h2>
              </div>

              <div className="flex rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-base)] p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setEmail('');
                    setPassword('');
                    setError('');
                  }}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    mode === 'register'
                      ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Create Account
                </button>
              </div>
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

              {mode === 'register' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-name"
                      className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Your Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]" />
                      <input
                        id="reg-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="reg-company"
                      className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Company or Team Name
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]" />
                      <input
                        id="reg-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Rivera Retail"
                        className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
                      />
                    </div>
                  </div>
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
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setResetEmail(email);
                        setResetError('');
                        setResetStep('request');
                        setForgotOpen(true);
                      }}
                      className="text-xs font-medium text-[var(--accent-secondary)] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      mode === 'login' ? 'current-password' : 'new-password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'register'
                        ? 'At least 8 characters'
                        : 'Enter password'
                    }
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
                  Keep me signed in
                </label>

                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('elena.vance@meridianfin.io');
                      setPassword('meridian-demo-2026');
                      setError('');
                    }}
                    className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--accent-primary-text)] cursor-pointer"
                  >
                    Use demo account
                  </button>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full mt-2"
              >
                {mode === 'login' ? 'Sign In' : 'Create Account & Start'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      <footer className="mx-auto mt-6 text-center text-[11px] text-[var(--text-subtle)]">
        {AGENCY_BRAND.fullName} • {AGENCY_BRAND.supportEmail}
      </footer>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Your Password"
        description={
          resetStep === 'request'
            ? 'Enter your email address to request a password reset.'
            : 'Enter your new password below.'
        }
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
              {resetStep === 'request' ? 'Send Reset Link' : 'Update Password'}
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
          {resetStep === 'request' ? (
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
          ) : (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="reset-token"
                  className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Reset Code
                </label>
                <input
                  id="reset-token"
                  type="text"
                  value={resetTokenInput}
                  onChange={(e) => setResetTokenInput(e.target.value)}
                  className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-xs font-mono-num text-[var(--text-primary)] focus-ring"
                />
              </div>
              <div>
                <label
                  htmlFor="reset-new-password"
                  className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                >
                  New Password (8+ characters)
                </label>
                <input
                  id="reset-new-password"
                  type="password"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="Enter new password"
                  className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus-ring"
                />
              </div>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}
