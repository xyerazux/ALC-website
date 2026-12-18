interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  accentColor?: 'teal' | 'navy' | 'brick';
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  accentColor = 'teal',
}: SectionHeaderProps) {
  const accentText =
    accentColor === 'brick'
      ? 'text-[var(--alc-brick)]'
      : accentColor === 'navy'
        ? 'text-[var(--alc-navy)]'
        : 'text-[var(--alc-teal)]';

  const alignClass = align === 'center' ? 'mx-auto text-center max-w-2xl' : 'max-w-2xl';

  return (
    <div className={alignClass}>
      {eyebrow && (
        <p className={`mb-2 text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}>
          {eyebrow}
        </p>
      )}
      <h2 className="font-heading text-2xl font-bold tracking-tight text-[var(--alc-navy)] sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-base leading-relaxed text-[var(--alc-ink-muted)]">{description}</p>
      )}
    </div>
  );
}
