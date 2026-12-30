export default function AdminLayout({ children }: { children?: React.ReactNode }) {
  return <div className="admin-layout"><div className="card p-6">{children}</div></div>;
}
