import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { registerUser, type AuthResponse } from '../auth';

interface Props {
  onAuthenticated: (response: AuthResponse) => void;
}

export default function RegisterPage({ onAuthenticated }: Props) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const incomingCode = (searchParams.get('ref') ?? '').trim().toUpperCase();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState(incomingCode);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const validate = (): string => {
    if (name.trim().length < 2) return 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Please enter a valid email address.';
    if (phone.trim() && !/^[+]?[0-9\s-]{10,15}$/.test(phone.trim())) return 'Please enter a valid phone number.';
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    if (!acceptedTerms) return 'Please accept the terms to continue.';
    return '';
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setBusy(true);
    try {
      const response = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        referralCode: referralCode.trim() || undefined,
      });
      onAuthenticated(response);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
      <div className="hidden lg:block">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Join ManyataStore</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-tight text-slate-900">Create your account</h1>
        <ul className="mt-8 space-y-3 text-base text-slate-600">
          <li>✓ Fresh groceries and everyday essentials</li>
          <li>✓ Save addresses and track your orders</li>
          <li>✓ Earn reward points with Refer & Earn</li>
        </ul>
      </div>

      <div className="card mx-auto w-full max-w-md p-8">
        <h2 className="font-display text-2xl font-bold text-slate-900">Register</h2>
        <p className="mt-1 text-sm text-slate-500">It only takes a minute.</p>

        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            Full name
            <input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="input mt-1.5" placeholder="Your name" />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Email address
            <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input mt-1.5" placeholder="you@example.com" />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Phone number <span className="font-normal text-slate-400">(optional)</span>
            <input type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input mt-1.5" placeholder="+91 98765 43210" />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Password
            <span className="relative mt-1.5 block">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input pr-11"
                placeholder="At least 8 characters"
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

          <label className="block text-sm font-semibold text-slate-700">
            Confirm password
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input mt-1.5"
              placeholder="Re-enter password"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Referral code <span className="font-normal text-slate-400">(optional)</span>
            <input
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              className="input mt-1.5 tracking-widest"
              placeholder="e.g. MS4K9Q"
            />
            {incomingCode ? <span className="mt-1 block text-xs font-normal text-brand-700">Referral code applied from your invite link.</span> : null}
          </label>

          <label className="flex items-start gap-3 text-sm text-slate-600">
            <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-1 h-4 w-4 accent-brand-600" />
            <span>
              I agree to the <Link to="/privacy-policy" className="font-semibold text-brand-700">Privacy Policy</Link> and the ManyataStore terms.
            </span>
          </label>

          {error ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={busy} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
