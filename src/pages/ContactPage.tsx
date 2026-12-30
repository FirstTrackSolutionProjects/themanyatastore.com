export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Contact</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-slate-900 sm:text-5xl">Get in touch</h1>
      <p className="mt-4 text-base text-slate-600">We'd love to hear from you.</p>
      <form className="card mt-8 grid gap-4 p-6" onSubmit={(e) => e.preventDefault()}>
        <input placeholder="Your name" className="input" />
        <input placeholder="Email" type="email" className="input" />
        <textarea placeholder="Message" rows={5} className="input" />
        <button className="btn-primary">Send Message</button>
      </form>
    </div>
  );
}