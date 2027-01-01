import { useState, type FormEvent } from 'react';
import { submitContactMessage } from '../api';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setBusy(true);
    try {
      const res = await submitContactMessage({ name: name.trim(), email: email.trim(), message: message.trim() });
      setStatus({ type: 'ok', text: res.message });
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setStatus({ type: 'err', text: err instanceof Error ? err.message : 'Could not send message.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Contact</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-slate-900 sm:text-5xl">Get in touch</h1>
      <p className="mt-4 text-base text-slate-600">We'd love to hear from you.</p>
      <form className="card mt-8 grid gap-4 p-6" onSubmit={submit}>
        <input required placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className="input" />
        <input required placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        <textarea required placeholder="Message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className="input" />
        {status ? (
          <p className={`rounded-xl border px-4 py-3 text-sm ${status.type === 'ok' ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
            {status.text}
          </p>
        ) : null}
        <button disabled={busy} className="btn-primary disabled:opacity-60">{busy ? 'Sending…' : 'Send Message'}</button>
      </form>
    </div>
  );
}
