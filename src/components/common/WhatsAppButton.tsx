import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, type WhatsAppContext } from '../../utils/whatsapp';

interface WhatsAppButtonProps {
  phoneNumber: string;
  context?: WhatsAppContext;
  label?: string;
  customMessage?: string;
  variant?: 'primary' | 'secondary' | 'outline';
  className?: string;
  tabIndex?: number;
}

export function WhatsAppButton({
  phoneNumber,
  context = 'umum',
  label = 'Hubungi via WhatsApp',
  customMessage,
  variant = 'primary',
  className = '',
  tabIndex,
}: WhatsAppButtonProps) {
  const href = buildWhatsAppUrl(phoneNumber, context, customMessage);

  const variantClasses =
    variant === 'primary'
      ? 'bg-[var(--alc-teal)] text-white hover:bg-[var(--alc-teal-deep)] border border-transparent'
      : variant === 'secondary'
        ? 'bg-[var(--alc-navy)] text-white hover:bg-[var(--alc-navy-deep)] border border-transparent'
        : 'bg-white text-[var(--alc-navy)] border border-[var(--alc-border)] hover:border-[var(--alc-teal)] hover:text-[var(--alc-teal)]';

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={tabIndex}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-sm)] px-5 py-2.5 text-sm font-semibold transition-colors duration-200 ${variantClasses} ${className}`}
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
