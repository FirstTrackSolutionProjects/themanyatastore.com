import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Gift, Package, ShoppingBag, User as UserIcon } from 'lucide-react';
import { apiFetch } from '../api';
import type { OrderRecord, User } from '../types';

interface DashboardData {
  profile: User;
  stats: {
    totalOrders: number;
    activeOrders: number;
    deliveredOrders: number;
    totalSpent: number;
    rewardPoints: number;
    referralCount: number;
  };
  orders: OrderRecord[];
}

interface Props {
  onProfileUpdated: (user: User) => void;
}

const STATUS_BADGE: Record<string, string> = {
  placed: 'bg-blue-50 text-blue-700',
  confirmed: 'bg-indigo-50 text-indigo-700',
  packed: 'bg-amber-50 text-amber-700',
  shipped: 'bg-purple-50 text-purple-700',
  delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
};

export default function CustomerDashboardPage({ onProfileUpdated }: Props) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saveMsg, setSaveMsg] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<DashboardData>('/api/customer/dashboard');
      setData(res);
      setName(res.profile.name || '');
      setPhone(res.profile.phone || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaveMsg('');
    try {
      const updated = await apiFetch<User>('/api/customer/profile', {
        method: 'PUT',
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
      });
      localStorage.setItem('user', JSON.stringify(updated));
      onProfileUpdated(updated);
      setSaveMsg('Profile updated.');
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : 'Could not update profile.');
    }
  };

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-16 text-slate-500">Loading your dashboard…</div>;
  if (error) return <div className="mx-auto max-w-6xl px-4 py-16 text-red-600">{error}</div>;
  if (!data) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Customer Dashboard</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">Welcome, {data.profile.name}</h1>
        </div>
        <div className="flex gap-2">
          <Link to="/refer-earn" className="btn-secondary py-2.5 text-sm"><Gift className="h-4 w-4" /> Refer & Earn</Link>
          <Link to="/shop" className="btn-primary py-2.5 text-sm"><ShoppingBag className="h-4 w-4" /> Shop Now</Link>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="card p-5"><p className="text-xs text-slate-500">Total Orders</p><p className="mt-1 font-display text-3xl font-bold text-slate-900">{data.stats.totalOrders}</p></div>
        <div className="card p-5"><p className="text-xs text-slate-500">Active Orders</p><p className="mt-1 font-display text-3xl font-bold text-brand-700">{data.stats.activeOrders}</p></div>
        <div className="card p-5"><p className="text-xs text-slate-500">Total Spent</p><p className="mt-1 font-display text-3xl font-bold text-slate-900">₹{data.stats.totalSpent}</p></div>
        <div className="card p-5"><p className="text-xs text-slate-500">Reward Points</p><p className="mt-1 font-display text-3xl font-bold text-purple-600">{data.stats.rewardPoints}</p></div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
            <Package className="h-5 w-5 text-brand-600" /> Your Orders
          </h2>
          {data.orders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">You haven't placed any orders yet.</p>
          ) : (
            <div className="mt-4 space-y-4">
              {data.orders.map((order) => (
                <div key={order.id} className="rounded-xl border border-slate-100 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">#{order.orderNumber}</p>
                      <p className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_BADGE[order.status] || 'bg-slate-100 text-slate-700'}`}>
                        {order.status}
                      </span>
                      <span className="font-bold text-brand-700">₹{order.total}</span>
                    </div>
                  </div>
                  <ul className="mt-3 space-y-1 border-t border-slate-50 pt-2 text-xs text-slate-600">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex justify-between">
                        <span>{item.productName} × {item.quantity}</span>
                        <span>₹{item.lineTotal}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-slate-400">Ship to: {order.shippingAddress}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={saveProfile} className="card h-fit space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
            <UserIcon className="h-5 w-5 text-brand-600" /> Profile
          </h2>
          <label className="block text-sm font-semibold text-slate-700">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} className="input mt-1" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Email
            <input disabled value={data.profile.email} className="input mt-1 bg-slate-50 text-slate-500" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Phone
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input mt-1" placeholder="+91 ..." />
          </label>
          {saveMsg ? <p className="text-xs font-medium text-brand-700">{saveMsg}</p> : null}
          <button type="submit" className="btn-primary w-full py-2.5 text-sm">Save Profile</button>
        </form>
      </div>
    </div>
  );
}
