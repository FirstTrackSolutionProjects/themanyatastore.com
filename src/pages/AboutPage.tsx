export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-600">About</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-slate-900 sm:text-5xl">
        We make everyday shopping delightful.
      </h1>
      <p className="mt-6 text-base leading-relaxed text-slate-600">
        ManyataStore brings groceries, snacks, dairy, bakery, beverages and household
        essentials together in one beautiful, fast store — so you can spend less time
        shopping and more time living.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { k: '5,000+', v: 'Products' },
          { k: '12k+', v: 'Happy shoppers' },
          { k: '15 min', v: 'Avg dispatch' },
        ].map((s) => (
          <div key={s.v} className="card p-6 text-center">
            <p className="font-display text-3xl font-bold text-brand-700">{s.k}</p>
            <p className="mt-1 text-sm text-slate-500">{s.v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}