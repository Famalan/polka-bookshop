import { useEffect, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function useTitle(title: string) {
  useEffect(() => { document.title = title + ' — Полка'; }, [title]);
}

export function PageHeading({ title, back, children }: {
  title: string; back?: { to: string; label: string }; children?: ReactNode;
}) {
  return <header className="page-heading">
    {back && <Link className="back-link" to={back.to}><ArrowLeft size={17} aria-hidden="true" />{back.label}</Link>}
    <h1>{title}</h1>
    {children}
  </header>;
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return <section className="empty-state"><h2>{title}</h2><div>{children}</div></section>;
}

export function MissingPage({ title, to, label }: { title: string; to: string; label: string }) {
  useTitle(title);
  return <div className="wrap page">
    <PageHeading title={title} />
    <Link className="button" to={to}>{label}</Link>
  </div>;
}
