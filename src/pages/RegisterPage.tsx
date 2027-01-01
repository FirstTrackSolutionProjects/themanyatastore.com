import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Store, User as UserIcon } from 'lucide-react';
import { getHomeRouteForRole, registerUser, type AuthResponse } from '../auth';

interface Props {
  onAuthenticated: (response: AuthResponse) => void;
}

export default function RegisterPage({ onAuthenticated }: Props) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const incomingCode = (searchParams.get('ref') ?? '').trim().toUpperCase();
  const initialType = searchParams.get('type') === 'partner' ? 'partner' : 'customer';

  const [accountType, setAccountType] = useState<'customer' | 'partner'>(initialType);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState(incomingCode);
  const [businessName, setBusinessName] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');
  const [address, setAddress] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const validate = (): string => {
    if (name.trim().length < 2) return 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Please enter a valid email address.';
    if (phone.trim() && !/^[+]?[0-9\s-]{10,15}$/.test(phone.trim())) return 'Please enter a valid phone number.';
    if (accountType === 'partner' && businessName.trim().length < 2) return 'Please enter your store / business name.';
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
        referralCode: accountType === 'customer' ? referralCode.trim() || undefined : undefined,
        accountType,
        businessName: accountType === 'partner' ? businessName.trim() : undefined,
        businessDescription: accountType === 'partner' ? businessDescription.trim() || undefined : undefined,
        address: accountType === 'partner' ? address.trim() || undefined : undefined,
      });
      onAuthenticated(response);
      navigate(getHomeRouteForRole(response.user.role), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
      <div className="hidden lg:block">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Join Manyatamart</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-tight text-slate-900">
          {accountType === 'partner' ? 'Sell on Manyatamart' : 'Create your account'}
        </h1>
        <ul className="mt-8 space-y-3 text-base text-slate-600">
          {accountType === 'partner' ? (
            <>
              <li>✓ List products with your own prices and stock quantities</li>
              <li>✓ Track your orders, revenue, and product stats</li>
              <li>✓ Report issues directly to the store owner</li>
            </>
          ) : (
            <>
              <li>✓ Fresh groceries and everyday essentials</li>
              <li>✓ Track your orders in your personal dashboard</li>
              <li>✓ Earn reward points with Refer & Earn</li>
            </>
          )}
        </ul>
      </div>

      <div className="card mx-auto w-full max-w-md p-8">
        <h2 className="font-display text-2xl font-bold text-slate-900">Register</h2>
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setAccountType('customer')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition ${
              accountType === 'customer' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            <UserIcon className="h-4 w-4" /> Customer
          </button>
          <button
            type="button"
            onClick={() => setAccountType('partner')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition ${
              accountType === 'partner' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Store className="h-4 w-4" /> Partner Seller
          </button>
        </div>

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

          {accountType === 'partner' ? (
            <>
              <label className="block text-sm font-semibold text-slate-700">
                Store / business name
                <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="input mt-1.5" placeholder="Your shop name" />
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Business address <span className="font-normal text-slate-400">(optional)</span>
                <input value={address} onChange={(e) => setAddress(e.target.value)} className="input mt-1.5" placeholder="Shop address / city" />
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                About your store <span className="font-normal text-slate-400">(optional)</span>
                <textarea rows={2} value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} className="input mt-1.5" placeholder="What do you sell?" />
              </label>
            </>
          ) : null}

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

          {accountType === 'customer' ? (
            <label className="block text-sm font-semibold text-slate-700">
              Referral code <span className="font-normal text-slate-400">(optional)</span>
              <input
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                className="input mt-1.5 tracking-widest"
                placeholder="e.g. MS4K9Q"
              />
            </label>
          ) : null}

          <label className="flex items-start gap-3 text-sm text-slate-600">
            <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-1 h-4 w-4 accent-brand-600" />
            <span>
              I agree to the <Link to="/privacy-policy" className="font-semibold text-brand-700">Privacy Policy</Link> and the Manyatamart terms.
            </span>
          </label>

          {error ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={busy} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy ? 'Creating account…' : accountType === 'partner' ? 'Submit Partner Application' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800">Login</Link>
        </p>
      </div>
    </div>
  );
}
