interface ContentPageProps {
  slug: string;
}
export default function ContentPage({ slug }: ContentPageProps) {
  return <div className="mx-auto max-w-4xl px-4 py-16"><h1 className="font-serif text-4xl font-bold text-brand-900">Page: {slug}</h1></div>;
}
