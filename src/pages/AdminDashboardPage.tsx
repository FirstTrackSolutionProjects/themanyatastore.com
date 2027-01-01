import { useEffect, useState, type FormEvent } from 'react';
import { apiFetch } from '../api';
import type { Category, OrderRecord, PartnerTicket, Product, SiteSettings } from '../types';

type Tab = 'overview' | 'partners' | 'products' | 'orders' | 'categories' | 'tickets' | 'inbox' | 'settings';

interface AdminOverview {
  totalRevenue: number;
  totalOrders: number;
  customersCount: number;
  partnersCount: number;
  pendingPartnersCount: number;
  productsCount: number;
  outOfStockCount: number;
  openTicketsCount: number;
  unreadMessagesCount: number;
  ordersByStatus: Record<string, number>;
}

interface AdminPartner {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  profile?: { businessName: string; approvalStatus: string; address?: string | null } | null;
  metrics: { productCount: number; activeProducts: number; unitsSold: number; revenue: number; openTickets: number };
}

interface ContactMsg {
  id: number;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface Props {
  onSettingsUpdated: (settings: SiteSettings) => void;
  onCatalogChanged: () => void;
}

export default function AdminDashboardPage({ onSettingsUpdated, onCatalogChanged }: Props) {
  const [tab, setTab] = useState<Tab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [partners, setPartners] = useState<AdminPartner[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tickets, setTickets] = useState<PartnerTicket[]>([]);
  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [notice, setNotice] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});

  const flash = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(''), 3000);
  };

  const loadAll = async () => {
    const [ov, pr, pd, od, ct, tk, mg, st] = await Promise.all([
      apiFetch<AdminOverview>('/api/admin/overview'),
      apiFetch<AdminPartner[]>('/api/admin/partners'),
      apiFetch<Product[]>('/api/admin/products'),
      apiFetch<OrderRecord[]>('/api/admin/orders'),
      apiFetch<Category[]>('/categories?includeHidden=true'),
      apiFetch<PartnerTicket[]>('/api/admin/tickets'),
      apiFetch<ContactMsg[]>('/api/admin/contacts'),
      apiFetch<SiteSettings>('/api/admin/settings'),
    ]);
    setOverview(ov);
    setPartners(pr);
    setProducts(pd);
    setOrders(od);
    setCategories(ct);
    setTickets(tk);
    setMessages(mg);
    setSettings(st);
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const updatePartnerStatus = async (userId: number, approvalStatus: 'approved' | 'suspended' | 'pending') => {
    await apiFetch(`/api/admin/partners/${userId}/status`, { method: 'PATCH', body: JSON.stringify({ approvalStatus }) });
    flash(`Partner status set to ${approvalStatus}.`);
    await loadAll();
  };

  const toggleProductField = async (p: Product, field: 'isActive' | 'isFeatured') => {
    await apiFetch(`/api/admin/products/${p.id}`, { method: 'PATCH', body: JSON.stringify({ [field]: !p[field] }) });
    await loadAll();
    onCatalogChanged();
  };

  const updateOrderStatus = async (orderId: number, status: string) => {
    await apiFetch(`/api/admin/orders/${orderId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    flash(`Order updated to ${status}.`);
    await loadAll();
  };

  const addCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await apiFetch('/api/admin/categories', { method: 'POST', body: JSON.stringify({ name: newCatName.trim() }) });
    setNewCatName('');
    flash('Category created.');
    await loadAll();
    onCatalogChanged();
  };

  const toggleCategoryVisibility = async (c: Category) => {
    await apiFetch(`/api/admin/categories/${c.id}`, { method: 'PATCH', body: JSON.stringify({ isVisible: !c.isVisible }) });
    await loadAll();
    onCatalogChanged();
  };

  const replyTicket = async (ticketId: number, status: string) => {
    await apiFetch(`/api/admin/tickets/${ticketId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminReply: replyDrafts[ticketId] || '' }),
    });
    flash('Ticket updated.');
    await loadAll();
  };

  const markRead = async (id: number) => {
    await apiFetch(`/api/admin/contacts/${id}/read`, { method: 'PATCH' });
    await loadAll();
  };

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const saved = await apiFetch<SiteSettings>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(settings) });
    setSettings(saved);
    onSettingsUpdated(saved);
    flash('Website settings saved and applied live.');
  };

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'partners', label: `Partners (${partners.length})` },
    { id: 'products', label: `Products (${products.length})` },
    { id: 'orders', label: `Orders (${orders.length})` },
    { id: 'categories', label: 'Categories' },
    { id: 'tickets', label: `Tickets (${tickets.filter((t) => t.status === 'open').length})` },
    { id: 'inbox', label: `Inbox (${messages.filter((m) => !m.isRead).length})` },
    { id: 'settings', label: 'Site Config' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Super Admin / Owner Panel</p>
      <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">Store Control Center</h1>

      {notice ? <p className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-sm font-medium text-green-700">{notice}</p> : null}

      <div className="mt-6 flex gap-1 overflow-x-auto border-b border-slate-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === t.id ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && overview ? (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="card p-5"><p className="text-xs text-slate-500">Total Revenue</p><p className="mt-1 font-display text-3xl font-bold text-brand-700">₹{overview.totalRevenue}</p></div>
          <div className="card p-5"><p className="text-xs text-slate-500">Total Orders</p><p className="mt-1 font-display text-3xl font-bold text-slate-900">{overview.totalOrders}</p></div>
          <div className="card p-5"><p className="text-xs text-slate-500">Customers</p><p className="mt-1 font-display text-3xl font-bold text-slate-900">{overview.customersCount}</p></div>
          <div className="card p-5"><p className="text-xs text-slate-500">Partners (Pending)</p><p className="mt-1 font-display text-3xl font-bold text-slate-900">{overview.partnersCount} <span className="text-base text-amber-600">({overview.pendingPartnersCount})</span></p></div>
          <div className="card p-5"><p className="text-xs text-slate-500">Products</p><p className="mt-1 font-display text-3xl font-bold text-slate-900">{overview.productsCount}</p></div>
          <div className="card p-5"><p className="text-xs text-slate-500">Out of Stock</p><p className="mt-1 font-display text-3xl font-bold text-amber-600">{overview.outOfStockCount}</p></div>
          <div className="card p-5"><p className="text-xs text-slate-500">Open Partner Tickets</p><p className="mt-1 font-display text-3xl font-bold text-red-600">{overview.openTicketsCount}</p></div>
          <div className="card p-5"><p className="text-xs text-slate-500">Unread Messages</p><p className="mt-1 font-display text-3xl font-bold text-purple-600">{overview.unreadMessagesCount}</p></div>
        </div>
      ) : null}

      {tab === 'partners' ? (
        <div className="card mt-6 overflow-x-auto p-6">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-slate-400">
              <tr><th className="pb-2">Business / Partner</th><th className="pb-2">Products</th><th className="pb-2">Units Sold</th><th className="pb-2">Revenue</th><th className="pb-2">Status</th><th className="pb-2 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {partners.map((p) => (
                <tr key={p.id}>
                  <td className="py-3"><p className="font-semibold text-slate-900">{p.profile?.businessName || p.name}</p><p className="text-xs text-slate-400">{p.email}</p></td>
                  <td className="py-3">{p.metrics.productCount}</td>
                  <td className="py-3">{p.metrics.unitsSold}</td>
                  <td className="py-3 font-semibold text-brand-700">₹{p.metrics.revenue}</td>
                  <td className="py-3 capitalize font-semibold">{p.profile?.approvalStatus || 'pending'}</td>
                  <td className="py-3 text-right space-x-2">
                    <button type="button" onClick={() => void updatePartnerStatus(p.id, 'approved')} className="rounded-lg bg-green-50 px-3 py-1 text-xs font-bold text-green-700">Approve</button>
                    <button type="button" onClick={() => void updatePartnerStatus(p.id, 'suspended')} className="rounded-lg bg-red-50 px-3 py-1 text-xs font-bold text-red-700">Suspend</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === 'products' ? (
        <div className="card mt-6 overflow-x-auto p-6">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-slate-400">
              <tr><th className="pb-2">Product</th><th className="pb-2">Created By Partner</th><th className="pb-2">Price</th><th className="pb-2">Stock</th><th className="pb-2 text-right">Toggles</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 font-medium text-slate-900">{p.name} <span className="text-xs text-slate-400">({p.category?.name || 'Uncategorized'})</span></td>
                  <td className="py-3 text-xs text-slate-600">{p.partner?.businessName || 'Store Owned'}</td>
                  <td className="py-3 font-semibold text-brand-700">₹{p.price}</td>
                  <td className="py-3">{p.stock ?? 0}</td>
                  <td className="py-3 text-right space-x-2">
                    <button type="button" onClick={() => void toggleProductField(p, 'isActive')} className={`rounded-lg px-2.5 py-1 text-xs font-bold ${p.isActive ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{p.isActive ? 'Active' : 'Hidden'}</button>
                    <button type="button" onClick={() => void toggleProductField(p, 'isFeatured')} className={`rounded-lg px-2.5 py-1 text-xs font-bold ${p.isFeatured ? 'bg-purple-50 text-purple-700' : 'bg-slate-100 text-slate-500'}`}>{p.isFeatured ? 'Featured' : 'Normal'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === 'orders' ? (
        <div className="card mt-6 overflow-x-auto p-6">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-slate-400">
              <tr><th className="pb-2">Order</th><th className="pb-2">Customer</th><th className="pb-2">Total</th><th className="pb-2">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 font-semibold">#{o.orderNumber}</td>
                  <td className="py-3">{o.customer?.name || 'Customer'} <span className="text-xs text-slate-400">{o.customer?.email}</span></td>
                  <td className="py-3 font-semibold text-brand-700">₹{o.total}</td>
                  <td className="py-3">
                    <select value={o.status} onChange={(e) => void updateOrderStatus(o.id, e.target.value)} className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold">
                      {['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === 'categories' ? (
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <form onSubmit={addCategory} className="card h-fit space-y-3 p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">Add Category</h2>
            <input required placeholder="Category name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} className="input" />
            <button type="submit" className="btn-primary w-full py-2.5 text-sm">Create</button>
          </form>
          <div className="card p-6 md:col-span-2 space-y-2">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-2.5 text-sm">
                <span className="font-semibold text-slate-900">{c.name}</span>
                <button type="button" onClick={() => void toggleCategoryVisibility(c)} className={`rounded-full px-3 py-1 text-xs font-bold ${c.isVisible ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                  {c.isVisible ? 'Visible' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'tickets' ? (
        <div className="mt-6 space-y-4">
          {tickets.length === 0 ? <div className="card p-6 text-sm text-slate-500">No partner tickets yet.</div> : tickets.map((t) => (
            <div key={t.id} className="card p-5 space-y-2">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-semibold text-slate-900">{t.subject} <span className="text-xs font-normal text-slate-400">by {t.partner?.partnerProfile?.businessName || t.partner?.name}</span></p>
                <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-bold capitalize">{t.priority} • {t.status.replace('_', ' ')}</span>
              </div>
              <p className="text-sm text-slate-600">{t.description}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                <input placeholder="Write owner reply…" value={replyDrafts[t.id] ?? t.adminReply ?? ''} onChange={(e) => setReplyDrafts({ ...replyDrafts, [t.id]: e.target.value })} className="input flex-1 py-2 text-sm" />
                <button type="button" onClick={() => void replyTicket(t.id, 'in_progress')} className="btn-secondary py-2 text-xs">In Progress</button>
                <button type="button" onClick={() => void replyTicket(t.id, 'resolved')} className="btn-primary py-2 text-xs">Resolve</button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'inbox' ? (
        <div className="mt-6 space-y-3">
          {messages.length === 0 ? <div className="card p-6 text-sm text-slate-500">Inbox is empty.</div> : messages.map((m) => (
            <div key={m.id} className="card flex flex-wrap items-start justify-between gap-3 p-5">
              <div>
                <p className="font-semibold text-slate-900">{m.name} <span className="text-xs font-normal text-slate-400">&lt;{m.email}&gt;</span></p>
                <p className="mt-1 text-sm text-slate-600">{m.message}</p>
              </div>
              {!m.isRead ? (
                <button type="button" onClick={() => void markRead(m.id)} className="rounded-lg bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">Mark Read</button>
              ) : <span className="text-xs text-slate-400">Read</span>}
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'settings' && settings ? (
        <form onSubmit={saveSettings} className="card mt-6 grid gap-4 p-6 md:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">Announcement Bar<input value={settings.announcementText} onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })} className="input mt-1" /></label>
          <label className="text-sm font-semibold text-slate-700">Hero Badge<input value={settings.heroBadge} onChange={(e) => setSettings({ ...settings, heroBadge: e.target.value })} className="input mt-1" /></label>
          <label className="text-sm font-semibold text-slate-700">Hero Title<input value={settings.heroTitle} onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })} className="input mt-1" /></label>
          <label className="text-sm font-semibold text-slate-700">Hero Highlight<input value={settings.heroHighlight} onChange={(e) => setSettings({ ...settings, heroHighlight: e.target.value })} className="input mt-1" /></label>
          <label className="text-sm font-semibold text-slate-700 md:col-span-2">Hero Subtitle<textarea rows={2} value={settings.heroSubtitle} onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })} className="input mt-1" /></label>
          <label className="text-sm font-semibold text-slate-700">Free Delivery Threshold (₹)<input type="number" value={settings.freeDeliveryThreshold} onChange={(e) => setSettings({ ...settings, freeDeliveryThreshold: Number(e.target.value) })} className="input mt-1" /></label>
          <label className="text-sm font-semibold text-slate-700">Delivery Fee (₹)<input type="number" value={settings.deliveryFee} onChange={(e) => setSettings({ ...settings, deliveryFee: Number(e.target.value) })} className="input mt-1" /></label>
          <label className="text-sm font-semibold text-slate-700">Support Email<input value={settings.supportEmail} onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })} className="input mt-1" /></label>
          <label className="text-sm font-semibold text-slate-700">Support Phone<input value={settings.supportPhone} onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })} className="input mt-1" /></label>
          <div className="md:col-span-2">
            <button type="submit" className="btn-primary">Save Live Configuration</button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
