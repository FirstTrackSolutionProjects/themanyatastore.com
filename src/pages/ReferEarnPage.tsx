import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Copy, Gift, Share2, Users } from 'lucide-react';
import { API_ORIGIN } from '../config';
import type { User } from '../types';

interface Referral {
  id: number;
  name: string;
  createdAt: string;
  rewarded: boolean;
}

interface ReferralData {
  referralCode: string;
  totalInvited: number;
  earnedCount: number;
  earnedPoints: number;
  referrals: Referral[];
}

interface Props {
  currentUser: User | null;
}

const HOW_IT_WORKS = [
  { step: '1', title: 'Share your code', text: 'Send your personal invite link to friends and family.' },
  { step: '2', title: 'They sign up', text: 'Your friend registers using your code.' },
  { step: '3', title: 'Both earn rewards', text: 'Points are credited after their first successful order.' },
];

export default function ReferEarnPage({ currentUser }: Props) {
  const [data, setData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!currentUser || !token) {
      setData(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch(`${API_ORIGIN}/customer/referrals`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'Could not load your referral details.');
        if (!cancelled) setData(result as ReferralData);
      })
      .catch((error: unknown) => {
        if (!cancelled) setMessage(error instanceof Error ? error.message : 'Could not load your referral details.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const inviteUrl = data ? `${window.location.origin}/register?ref=${encodeURIComponent(data.referralCode)}` : '';
  const inviteText = data
    ? `Join ManyataStore with my referral code ${data.referralCode}. We both get reward points after your first order: ${inviteUrl}`
    : '';

  const copyInvite = async () => {
    if (!inviteText) return;
    try {
      await navigator.clipboard.writeText(inviteText);
      setCopied(true);
      setMessage('Invite copied. Share it with your friends.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setMessage(`Copy this invite: ${inviteText}`);
    }
  };

  const shareInvite = async () => {
    if (!inviteText) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Join ManyataStore', text: inviteText });
      } catch {
        /* share sheet dismissed */
      }
    } else {
      await copyInvite();
    }
  };

  return (
    <main className="min-h-[60vh] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-600 to-purple-600 p-8 text-white shadow-lg sm:p-12">
          <Gift className="h-10 w-10 text-white/90" />
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-brand-100">ManyataStore Refer & Earn</p>
          <h1 className="mt-3 max-w-2xl font-serif text-3xl font-bold sm:text-5xl">Invite friends. Earn reward points together.</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/90">
            Share your invite code. When a friend signs up and completes their first order, you earn 100 points and they get 50 points.
          </p>
        </section>

        {message ? (
          <p role="status" className="mt-5 break-words rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900">
            {message}
          </p>
        ) : null}

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="card p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{item.step}</span>
              <h2 className="mt-4 font-bold text-slate-900">{item.title}</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">{item.text}</p>
            </div>
          ))}
        </section>

        {loading ? (
          <div className="card mt-8 p-6 text-slate-600" role="status">Loading your referral account…</div>
        ) : data ? (
          <>
            <section className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="card p-5">
                <p className="text-sm text-slate-500">Friends invited</p>
                <b className="mt-2 block text-3xl text-brand-700">{data.totalInvited}</b>
              </div>
              <div className="card p-5">
                <p className="text-sm text-slate-500">Successful referrals</p>
                <b className="mt-2 block text-3xl text-brand-700">{data.earnedCount}</b>
              </div>
              <div className="card p-5">
                <p className="text-sm text-slate-500">Reward points earned</p>
                <b className="mt-2 block text-3xl text-brand-700">{data.earnedPoints}</b>
              </div>
            </section>

            <section className="card mt-5 p-6">
              <p className="text-sm font-semibold text-slate-500">Your referral code</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-50 p-4">
                <b className="break-all text-2xl tracking-widest text-brand-900">{data.referralCode}</b>
                <button type="button" onClick={() => void copyInvite()} className="btn-secondary px-4 py-2 text-sm">
                  {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied' : 'Copy invite'}
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={() => void shareInvite()} className="btn-primary">
                  <Share2 className="h-4 w-4" /> Share invite
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(inviteText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                >
                  Share on WhatsApp
                </a>
              </div>
            </section>

            <section className="card mt-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                  <Users className="h-5 w-5 text-brand-600" /> Your invited friends
                </h2>
                <span className="text-sm text-slate-500">{data.totalInvited} joined</span>
              </div>
              {data.referrals.length ? (
                <ul className="mt-3 divide-y divide-slate-100">
                  {data.referrals.map((referral) => (
                    <li key={referral.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <span className="font-medium text-slate-800">{referral.name || 'ManyataStore member'}</span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          referral.rewarded ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {referral.rewarded ? 'Reward earned' : 'Joined'}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-slate-500">No friends have joined with your code yet. Share your invite to get started.</p>
              )}
            </section>
          </>
        ) : currentUser ? null : (
          <section className="card mt-8 p-8">
            <h2 className="text-xl font-bold text-slate-900">Start inviting friends</h2>
            <p className="mt-2 leading-7 text-slate-600">
              Create a free ManyataStore account to get your personal referral code and track the friends who join.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary">Create account</Link>
              <Link to="/login" className="btn-secondary">Login</Link>
            </div>
          </section>
        )}

        <p className="mt-6 text-center text-xs leading-5 text-slate-500">
          Reward points are credited after the invited friend completes their first successful order. Points can be used as per ManyataStore rewards terms.
        </p>
      </div>
    </main>
  );
}
