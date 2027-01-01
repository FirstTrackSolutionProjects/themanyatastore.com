import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, ChevronDown, ShoppingBasket, Store, ShieldCheck } from 'lucide-react';

interface Guide {
  title: string;
  text: string;
}

const SHOPPING_GUIDES: Guide[] = [
  { title: 'Placing your first order', text: 'Add items to your cart, check the total and the free-delivery threshold, then choose a delivery address at checkout.' },
  { title: 'Delivery time and charges', text: 'Orders above ₹499 get free delivery. Smaller orders have a small delivery fee shown in the cart before you pay.' },
  { title: 'Substitutions and missing items', text: 'If an item is out of stock we show it as unavailable, so you always know what is coming and what is not.' },
  { title: 'Returns and refunds', text: 'Report damaged or wrong items within the time shown on your order. Refunds go back to your original payment method.' },
];

const PARTNER_GUIDES: Guide[] = [
  { title: 'List products the right way', text: 'Use clear names with the unit or weight, a plain photo on a light background, and an accurate MRP.' },
  { title: 'Keep stock updated', text: 'Update inventory daily. Hide items you cannot supply so customers do not face cancellations.' },
  { title: 'Pricing and offers', text: 'Show the regular price and the selling price honestly. Discounts should match what the customer pays at checkout.' },
  { title: 'Payouts and settlements', text: 'Check your wallet and settlement history every week. Reach out to support if any amount looks wrong.' },
];

const QUALITY_GUIDES: Guide[] = [
  { title: 'Check freshness at delivery', text: 'Look at the expiry or best-before date and the packaging seal before you accept a delivery.' },
  { title: 'Store groceries well', text: 'Keep dairy chilled, store dry staples in airtight jars, and keep vegetables in a ventilated basket.' },
  { title: 'Read the labels', text: 'Look for FSSAI license numbers, veg/non-veg symbols, net weight and allergen information.' },
];

const FAQS = [
  { q: 'What is the minimum order?', a: 'There is no minimum order. Orders above ₹499 get free delivery.' },
  { q: 'How do I earn reward points?', a: 'Share your referral code from the Refer & Earn page. Points are credited after your friend’s first successful order.' },
  { q: 'Can I pay online?', a: 'Yes. Secure online payments are supported at checkout.' },
  { q: 'How do I become a partner?', a: 'Contact us from the Partner with us link in the footer and our team will reach out with onboarding details.' },
];

function GuideList({ items }: { items: Guide[] }) {
  return (
    <ul className="mt-5 space-y-4">
      {items.map((item) => (
        <li key={item.title} className="rounded-xl bg-slate-50 p-4">
          <p className="font-semibold text-slate-900">{item.title}</p>
          <p className="mt-1 text-sm leading-6 text-slate-600">{item.text}</p>
        </li>
      ))}
    </ul>
  );
}

export default function LearnPage() {
  const { hash } = useLocation();

  // Footer links such as /learn#faq should scroll to that section.
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  return (
    <main className="px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <section className="rounded-3xl bg-gradient-to-br from-brand-50 via-white to-purple-50 p-8 shadow-soft sm:p-12">
          <BookOpen className="h-10 w-10 text-brand-600" />
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-brand-600">Learn</p>
          <h1 className="mt-3 max-w-2xl font-serif text-3xl font-bold text-slate-900 sm:text-5xl">
            Shop smarter, sell better, and buy with confidence
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Guides for shoppers and partners, plus quick answers to common questions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
            <a href="#shopping" className="rounded-full bg-white px-4 py-2 text-brand-700 shadow-soft">Shopping</a>
            <a href="#partners" className="rounded-full bg-white px-4 py-2 text-brand-700 shadow-soft">For partners</a>
            <a href="#quality" className="rounded-full bg-white px-4 py-2 text-brand-700 shadow-soft">Freshness & quality</a>
            <a href="#faq" className="rounded-full bg-white px-4 py-2 text-brand-700 shadow-soft">FAQs</a>
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <section id="shopping" className="card scroll-mt-28 p-6">
            <ShoppingBasket className="h-6 w-6 text-brand-600" />
            <h2 className="mt-3 font-display text-2xl font-bold text-slate-900">For shoppers</h2>
            <GuideList items={SHOPPING_GUIDES} />
          </section>

          <section id="partners" className="card scroll-mt-28 p-6">
            <Store className="h-6 w-6 text-brand-600" />
            <h2 className="mt-3 font-display text-2xl font-bold text-slate-900">For partners</h2>
            <GuideList items={PARTNER_GUIDES} />
            <Link to="/contact" className="btn-primary mt-6 w-full">Partner with us</Link>
          </section>

          <section id="quality" className="card scroll-mt-28 p-6">
            <ShieldCheck className="h-6 w-6 text-brand-600" />
            <h2 className="mt-3 font-display text-2xl font-bold text-slate-900">Freshness & quality</h2>
            <GuideList items={QUALITY_GUIDES} />
          </section>
        </div>

        <section id="faq" className="card mt-8 scroll-mt-28 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-slate-900">Frequently asked questions</h2>
          <div className="mt-5 divide-y divide-slate-100">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                  {faq.q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-6 text-slate-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
