import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { getHomeRouteForRole, loginUser, type AuthResponse } from '../auth';

interface Props {
  onAuthenticated: (response: AuthResponse) => void;
}

export default function LoginPage({ onAuthenticated }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setBusy(true);
    try {
      const response = await loginUser({ email: email.trim(), password });
      onAuthenticated(response);
      navigate(fromPath || getHomeRouteForRole(response.user.role), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[70vh] max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
      <div className="hidden lg:block">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Welcome back</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-tight text-slate-900">Log in to Manyatamart</h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-slate-500">
          Customers, seller partners, and store owners can sign in here to access their dashboard.
        </p>
        <img
          src="/images/photos/store-aisle.webp"
          alt=""
          className="mt-10 aspect-[4/3] w-full max-w-md rounded-3xl object-cover shadow-lift"
        />
      </div>

      <div className="card mx-auto w-full max-w-md p-8">
        <h2 className="font-display text-2xl font-bold text-slate-900">Login</h2>
        <p className="mt-1 text-sm text-slate-500">Enter your email and password to continue.</p>

        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            Email address
            <span className="relative mt-1.5 block">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input pl-11"
              />
            </span>
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Password
            <span className="relative mt-1.5 block">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                className="input pl-11 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </span>
          </label>

          {error ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={busy} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy ? 'Logging in…' : 'Login'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          New to Manyatamart?{' '}
          <Link to="/register" state={location.state} className="font-semibold text-brand-700 hover:text-brand-800">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
