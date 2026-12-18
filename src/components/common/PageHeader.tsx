import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  accentColor?: 'teal' | 'navy' | 'brick';
  children?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  accentColor = 'teal',
  children,
}: PageHeaderProps) {
  const eyebrowClass =
    accentColor === 'brick'
      ? 'text-[var(--alc-brick)] border-[var(--alc-brick)]'
      : accentColor === 'navy'
        ? 'text-[var(--alc-navy)] border-[var(--alc-navy)]'
        : 'text-[var(--alc-teal)] border-[var(--alc-teal)]';

  return (
    <section className="relative overflow-hidden border-b border-[var(--alc-border)] bg-[var(--alc-warm)] islamic-geo-light py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <p
          className={`inline-block border-l-2 pl-3 text-xs font-semibold uppercase tracking-[0.14em] ${eyebrowClass}`}
        >
          {eyebrow}
        </p>
        <h1 className="mt-2.5 font-heading text-2xl font-bold tracking-tight text-[var(--alc-navy)] sm:text-3xl lg:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--alc-ink-muted)] sm:text-base">
          {description}
        </p>
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
