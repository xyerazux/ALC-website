interface BrandLogoProps {
  variant?: 'header' | 'footer' | 'large';
  showText?: boolean;
}

export function BrandLogo({ variant = 'header', showText = true }: BrandLogoProps) {
  const sizeClass =
    variant === 'large'
      ? 'h-14 w-auto sm:h-16'
      : variant === 'footer'
        ? 'h-12 w-auto sm:h-14'
        : 'h-9 w-auto sm:h-11';

  return (
    <span className="inline-flex min-w-0 items-center gap-2.5 sm:gap-3">
      <span className="inline-flex shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-white p-1 ring-1 ring-[var(--alc-border)]">
        <img
          src="/brand/logoalc-sm.png"
          alt="Logo Al-Muhzam Learning Center dan PAUD Al-Muhzam"
          width={280}
          height={256}
          className={`${sizeClass} object-contain`}
          decoding="async"
        />
      </span>
      {showText && (
        <span className="flex min-w-0 flex-col leading-tight">
          <span
            className={`truncate font-heading text-xs font-bold tracking-tight sm:text-base ${
              variant === 'footer' ? 'text-white' : 'text-[var(--alc-navy)]'
            }`}
          >
            Al-Muhzam Learning Center
          </span>
          <span
            className={`truncate text-[10px] font-medium tracking-wide sm:text-xs ${
              variant === 'footer' ? 'text-slate-300' : 'text-[var(--alc-teal)]'
            }`}
          >
            PAUD &amp; Rumah Qur&apos;an Al-Muhzam
          </span>
        </span>
      )}
    </span>
  );
}
