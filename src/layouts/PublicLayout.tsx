import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Mail, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { PUBLIC_NAV_ITEMS } from '../config/site';
import { useContactInfo } from '../hooks/useSiteData';
import { BrandLogo } from '../components/common/BrandLogo';
import { WhatsAppButton } from '../components/common/WhatsAppButton';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { contact } = useContactInfo();
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--alc-offwhite)] text-[var(--alc-ink)]">
      <a href="#main-content" className="skip-to-content">
        Langsung ke konten utama
      </a>

      {/* Top Info Strip (hanya tampil di tablet/desktop agar layar HP langsung fokus ke navbar & hero) */}
      <div className="hidden border-b border-[var(--alc-navy-deep)] bg-[var(--alc-navy)] text-xs text-slate-200 md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <p className="truncate">
            Lembaga Pendidikan &amp; Dakwah Islam • Berdiri Sejak 2015 • Cileungsi, Bogor
          </p>
          <div className="flex items-center gap-5">
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex items-center gap-1.5 hover:text-white"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{contact.email}</span>
            </a>
            <a
              href={buildWhatsAppUrl(contact.whatsappNumber, 'umum')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-white hover:underline"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WA: {contact.whatsappDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Header & Navigation */}
      <header className="sticky top-0 z-40 border-b border-[var(--alc-border)] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          <Link to="/" className="min-w-0 shrink" aria-label="Beranda Al-Muhzam Learning Center">
            <BrandLogo variant="header" />
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--alc-navy-soft)] font-semibold text-[var(--alc-navy)]'
                      : 'text-[var(--alc-ink-muted)] hover:bg-[var(--alc-warm)] hover:text-[var(--alc-navy)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:block">
            <WhatsAppButton
              phoneNumber={contact.whatsappNumber}
              context="umum"
              label="WhatsApp"
              variant="primary"
              className="px-4 py-2 text-xs"
            />
          </div>

          {/* Aksi cepat di HP/Tablet: tombol WhatsApp ringkas + hamburger menu */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <a
              href={buildWhatsAppUrl(contact.whatsappNumber, 'umum')}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Hubungi pengelola ALC via WhatsApp"
              className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--alc-teal)] px-3 text-xs font-semibold text-white hover:bg-[var(--alc-teal-deep)]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden xs:inline sm:inline">WA</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--alc-border)] text-[var(--alc-navy)] hover:bg-[var(--alc-warm)]"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer ringkas & mudah disentuh */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-[var(--alc-border)] bg-white px-4 pb-4 pt-2 lg:hidden"
          >
            <nav aria-label="Navigasi mobile" className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {PUBLIC_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex min-h-[42px] items-center rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-[var(--alc-navy-soft)] font-semibold text-[var(--alc-navy)]'
                        : 'text-[var(--alc-ink)] hover:bg-[var(--alc-warm)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 border-t border-[var(--alc-border)] pt-3">
              <WhatsAppButton
                phoneNumber={contact.whatsappNumber}
                context="umum"
                label={`Hubungi via WhatsApp (${contact.whatsappDisplay})`}
                className="w-full"
              />
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--alc-navy-deep)] bg-[var(--alc-navy-deep)] text-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="grid gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-5">
              <BrandLogo variant="footer" />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
                {contact.footerNotice}
              </p>
              <p className="mt-3 flex items-start gap-2 text-sm text-slate-300">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#66c2c7]" aria-hidden="true" />
                <span>{contact.address}</span>
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
                Jelajahi Website
              </h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-1">
                {PUBLIC_NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="text-slate-300 transition-colors hover:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
                Kontak Resmi ALC
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <a
                    href={buildWhatsAppUrl(contact.whatsappNumber, 'umum')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-slate-200 hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-[#66c2c7]" aria-hidden="true" />
                    <span>WhatsApp: {contact.whatsappDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex items-center gap-2 break-all text-slate-200 hover:text-white"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#66c2c7]" aria-hidden="true" />
                    <span>{contact.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-slate-200 hover:text-white"
                  >
                    <Instagram className="h-4 w-4 shrink-0 text-[#66c2c7]" aria-hidden="true" />
                    <span>Instagram: {contact.instagramHandle}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center">
            <p>
              &copy; {new Date().getFullYear()} Al-Muhzam Learning Center (ALC). Seluruh hak cipta
              dilindungi.
            </p>
            <p className="text-slate-400">
              Made by{' '}
              <a
                href="https://linktr.ee/akhtrrrr"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-slate-300 underline-offset-2 hover:text-white hover:underline"
              >
                Akhtar
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
