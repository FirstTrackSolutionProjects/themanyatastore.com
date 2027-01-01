import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, LifeBuoy, Package, Pencil, Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../api';
import type { Category, PartnerTicket, Product } from '../types';

interface SaleRow {
  id: number;
  orderNumber: string;
  orderStatus: string;
  customerName: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  createdAt: string;
}

interface PartnerDashboardData {
  profile: {
    id: number;
    businessName: string;
    approvalStatus: 'pending' | 'approved' | 'suspended';
    adminNotes?: string | null;
  } | null;
  stats: {
    totalProducts: number;
    activeProducts: number;
    lowStockCount: number;
    totalOrders: number;
    totalUnitsSold: number;
    totalRevenue: number;
    openTickets: number;
  };
  products: Product[];
  recentSales: SaleRow[];
  tickets: PartnerTicket[];
}

interface Props {
  categories: Category[];
  onCatalogChanged: () => void;
}

const EMPTY_FORM = {
  name: '',
  unit: '',
  price: '',
  regularPrice: '',
  salePrice: '',
  stock: '0',
  categoryId: '',
  imageUrl: '',
  description: '',
  isActive: true,
};

export default function PartnerDashboardPage({ categories, onCatalogChanged }: Props) {
  const [data, setData] = useState<PartnerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'products' | 'sales' | 'tickets'>('products');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formMsg, setFormMsg] = useState('');
  const [ticketForm, setTicketForm] = useState({ subject: '', category: 'product', priority: 'medium', description: '' });
  const [ticketMsg, setTicketMsg] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<PartnerDashboardData>('/api/partner/dashboard');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load partner dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const submitProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormMsg('');
    const payload = {
      name: form.name.trim(),
      unit: form.unit.trim() || null,
      price: Number(form.price),
      regularPrice: form.regularPrice ? Number(form.regularPrice) : null,
      salePrice: form.salePrice ? Number(form.salePrice) : null,
      stock: Number(form.stock),
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      imageUrl: form.imageUrl.trim() || null,
      description: form.description.trim(),
      isActive: form.isActive,
    };

    try {
      if (editingId) {
        await apiFetch(`/api/partner/products/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setFormMsg('Product updated.');
      } else {
        await apiFetch('/api/partner/products', { method: 'POST', body: JSON.stringify(payload) });
        setFormMsg('Product added to catalog.');
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      await load();
      onCatalogChanged();
    } catch (err) {
      setFormMsg(err instanceof Error ? err.message : 'Could not save product.');
    }
  };

  const editProduct = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      unit: p.unit || '',
      price: String(p.price),
      regularPrice: p.regularPrice ? String(p.regularPrice) : '',
      salePrice: p.salePrice ? String(p.salePrice) : '',
      stock: String(p.stock ?? 0),
      categoryId: p.categoryId ? String(p.categoryId) : '',
      imageUrl: p.imageUrl || '',
      description: p.description || '',
      isActive: p.isActive !== false,
    });
    setTab('products');
  };

  const deleteProduct = async (id: number) => {
    try {
      await apiFetch(`/api/partner/products/${id}`, { method: 'DELETE' });
      await load();
      onCatalogChanged();
    } catch (err) {
      setFormMsg(err instanceof Error ? err.message : 'Could not delete product.');
    }
  };

  const submitTicket = async (e: FormEvent) => {
    e.preventDefault();
    setTicketMsg('');
    try {
      await apiFetch('/api/partner/tickets', { method: 'POST', body: JSON.stringify(ticketForm) });
      setTicketForm({ subject: '', category: 'product', priority: 'medium', description: '' });
      setTicketMsg('Issue reported to the store owner.');
      await load();
    } catch (err) {
      setTicketMsg(err instanceof Error ? err.message : 'Could not submit ticket.');
    }
  };

  if (loading) return <div className="mx-auto max-w-7xl px-4 py-16 text-slate-500">Loading Seller Hub…</div>;
  if (error) return <div className="mx-auto max-w-7xl px-4 py-16 text-red-600">{error}</div>;
  if (!data) return null;

  const approved = data.profile?.approvalStatus === 'approved' || !data.profile;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Partner Seller Hub</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">{data.profile?.businessName || 'Seller Dashboard'}</h1>
      </div>

      {data.profile && data.profile.approvalStatus !== 'approved' ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">Account status: {data.profile.approvalStatus.toUpperCase()}</p>
            <p>Product listing will be enabled once the store owner approves your seller account.</p>
            {data.profile.adminNotes ? <p className="mt-1 text-xs">Note: {data.profile.adminNotes}</p> : null}
          </div>
        </div>
      ) : null}

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        <div className="card p-5"><p className="text-xs text-slate-500">Revenue</p><p className="mt-1 font-display text-2xl font-bold text-brand-700">₹{data.stats.totalRevenue}</p></div>
        <div className="card p-5"><p className="text-xs text-slate-500">Units Sold</p><p className="mt-1 font-display text-2xl font-bold text-slate-900">{data.stats.totalUnitsSold}</p></div>
        <div className="card p-5"><p className="text-xs text-slate-500">Products</p><p className="mt-1 font-display text-2xl font-bold text-slate-900">{data.stats.totalProducts}</p></div>
        <div className="card p-5"><p className="text-xs text-slate-500">Low Stock (≤10)</p><p className="mt-1 font-display text-2xl font-bold text-amber-600">{data.stats.lowStockCount}</p></div>
        <div className="card p-5"><p className="text-xs text-slate-500">Open Issues</p><p className="mt-1 font-display text-2xl font-bold text-red-600">{data.stats.openTickets}</p></div>
      </div>

      <div className="mt-8 flex gap-2 border-b border-slate-200">
        {(['products', 'sales', 'tickets'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold capitalize transition ${
              tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t === 'tickets' ? 'Report Problem / Tickets' : t}
          </button>
        ))}
      </div>

      {tab === 'products' ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form onSubmit={submitProduct} className="card h-fit space-y-3 p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <Plus className="h-4 w-4 text-brand-600" /> {editingId ? 'Edit Product' : 'Add New Product'}
            </h2>
            <input required disabled={!approved} placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
            <div className="grid grid-cols-2 gap-2">
              <input required disabled={!approved} type="number" step="0.01" min="0" placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input" />
              <input required disabled={!approved} type="number" min="0" placeholder="Stock qty" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input disabled={!approved} type="number" step="0.01" min="0" placeholder="MRP (optional)" value={form.regularPrice} onChange={(e) => setForm({ ...form, regularPrice: e.target.value })} className="input" />
              <input disabled={!approved} type="number" step="0.01" min="0" placeholder="Sale price" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} className="input" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input disabled={!approved} placeholder="Unit (e.g. 1 kg)" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="input" />
              <select disabled={!approved} value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="input">
                <option value="">Category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <input disabled={!approved} placeholder="Image URL (optional)" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="input" />
            <textarea disabled={!approved} rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" />
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active (visible on store)
            </label>
            {formMsg ? <p className="text-xs font-medium text-brand-700">{formMsg}</p> : null}
            <div className="flex gap-2">
              <button disabled={!approved} type="submit" className="btn-primary flex-1 py-2.5 text-sm disabled:opacity-50">
                {editingId ? 'Update' : 'Add Product'}
              </button>
              {editingId ? (
                <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }} className="btn-secondary py-2.5 text-sm">Cancel</button>
              ) : null}
            </div>
          </form>

          <div className="card overflow-x-auto p-6 lg:col-span-2">
            <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <Package className="h-4 w-4 text-brand-600" /> Your Listed Products ({data.products.length})
            </h2>
            {data.products.length === 0 ? (
              <p className="text-sm text-slate-500">No products listed yet.</p>
            ) : (
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="pb-2">Product</th>
                    <th className="pb-2">Price</th>
                    <th className="pb-2">Stock</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 font-medium text-slate-900">{p.name} <span className="text-xs text-slate-400">{p.unit}</span></td>
                      <td className="py-3 font-semibold text-brand-700">₹{p.price}</td>
                      <td className={`py-3 font-semibold ${(p.stock ?? 0) <= 10 ? 'text-amber-600' : 'text-slate-700'}`}>{p.stock ?? 0}</td>
                      <td className="py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.isActive ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{p.isActive ? 'Active' : 'Hidden'}</span></td>
                      <td className="py-3 text-right">
                        <button type="button" onClick={() => editProduct(p)} className="mr-1 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => void deleteProduct(p.id)} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : null}

      {tab === 'sales' ? (
        <div className="card mt-6 overflow-x-auto p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-slate-900">Recent Sales for Your Products</h2>
          {data.recentSales.length === 0 ? (
            <p className="text-sm text-slate-500">No sales recorded yet.</p>
          ) : (
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-slate-100 text-xs uppercase text-slate-400">
                <tr><th className="pb-2">Order</th><th className="pb-2">Product</th><th className="pb-2">Qty</th><th className="pb-2">Amount</th><th className="pb-2">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {data.recentSales.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 font-medium">#{s.orderNumber}</td>
                    <td className="py-3">{s.productName}</td>
                    <td className="py-3">{s.quantity}</td>
                    <td className="py-3 font-semibold text-brand-700">₹{s.lineTotal}</td>
                    <td className="py-3 capitalize">{s.orderStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : null}

      {tab === 'tickets' ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form onSubmit={submitTicket} className="card h-fit space-y-3 p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <LifeBuoy className="h-4 w-4 text-brand-600" /> Report a Problem
            </h2>
            <input required placeholder="Subject" value={ticketForm.subject} onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })} className="input" />
            <div className="grid grid-cols-2 gap-2">
              <select value={ticketForm.category} onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })} className="input">
                <option value="product">Product</option>
                <option value="order">Order</option>
                <option value="payout">Payout</option>
                <option value="technical">Technical</option>
                <option value="other">Other</option>
              </select>
              <select value={ticketForm.priority} onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })} className="input">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <textarea required rows={3} placeholder="Describe the issue…" value={ticketForm.description} onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })} className="input" />
            {ticketMsg ? <p className="text-xs font-medium text-brand-700">{ticketMsg}</p> : null}
            <button type="submit" className="btn-primary w-full py-2.5 text-sm">Submit Issue</button>
          </form>

          <div className="card p-6 lg:col-span-2">
            <h2 className="mb-4 font-display text-lg font-bold text-slate-900">Your Support Tickets</h2>
            {data.tickets.length === 0 ? (
              <p className="text-sm text-slate-500">No tickets submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {data.tickets.map((t) => (
                  <div key={t.id} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900">{t.subject}</p>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold capitalize">{t.status.replace('_', ' ')}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{t.description}</p>
                    {t.adminReply ? (
                      <p className="mt-2 rounded-lg bg-brand-50 p-2.5 text-xs text-brand-900"><b>Owner reply:</b> {t.adminReply}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
