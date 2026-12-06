import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowUp, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { useBootstrap } from '../context/BootstrapContext.jsx';
import { resolveAssetUrl } from '../services/api.js';

const DEFAULT_NAV = [
  { label: 'Home', path: '/' },
  { label: 'People', path: '/people' },
  { label: 'Research & Projects', path: '/research' },
  { label: 'Publications', path: '/publications' },
  { label: 'News', path: '/news' },
  { label: 'Activities', path: '/activities' },
  { label: 'Openings', path: '/openings' },
  { label: 'Contact', path: '/contact' },
];

export function PublicLayout() {
  const { bootstrap, themeMode, toggleTheme } = useBootstrap();
  const [mobileOpen, setMobileOpen] = useState(false);

  const settings = bootstrap?.settings;
  const rawHeaderNav = bootstrap?.navigation?.header || [];
  const filteredNav = rawHeaderNav.filter(
    (n) => !['/about', '/projects', '/facilities'].includes(n.path),
  );
  const headerNav = filteredNav.length > 0 ? filteredNav : DEFAULT_NAV;

  const rawFooterNav = bootstrap?.navigation?.footer || [];
  const filteredFooter = rawFooterNav.filter(
    (n) => !['/about', '/projects', '/facilities'].includes(n.path),
  );
  const footerNav = filteredFooter.length > 0 ? filteredFooter : DEFAULT_NAV;

  const tickerItems = settings?.tickerItems || [];
  const logoSrc = resolveAssetUrl(settings?.logoUrl || '/logo.png');

  return (
    <div className="min-h-screen flex flex-col bg-[var(--smile-bg)] text-[var(--smile-ink)] transition-colors duration-200">
      {/* Full-Width Sticky Navbar */}
      <header className="sticky top-0 z-40 w-full bg-[var(--smile-header-bg)] backdrop-blur border-b border-[var(--smile-line)] shadow-[0_2px_0_var(--smile-green)] text-[var(--smile-ink)]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-4 h-18 py-2">
          <Link
            to="/"
            className="flex items-center gap-3 shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <img
              src={logoSrc}
              alt={`${settings?.shortName || 'SMILE Lab'} logo`}
              className="h-12 sm:h-14 w-auto object-contain bg-white rounded-md p-0.5"
            />
            <div className="hidden sm:block leading-tight">
              <span className="block font-display font-extrabold text-base text-[var(--smile-heading)]">
                {settings?.shortName || 'SMILE Lab'}
              </span>
              <span className="block text-xs text-[var(--smile-soft)]">DAU, Gandhinagar</span>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-1">
            {headerNav.map((item) =>
              item.isExternal ? (
                <a
                  key={item._id || item.path}
                  href={item.path}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-md text-sm font-medium text-[var(--smile-ink)] hover:bg-[var(--smile-hover)] hover:text-[var(--smile-green-text)] transition whitespace-nowrap"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item._id || item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition whitespace-nowrap ${
                      isActive
                        ? 'bg-[var(--smile-btn-bg)] text-white'
                        : 'text-[var(--smile-ink)] hover:bg-[var(--smile-hover)] hover:text-[var(--smile-green-text)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-md border border-[var(--smile-line)] text-[var(--smile-ink)] hover:bg-[var(--smile-hover)] transition cursor-pointer"
              aria-label={`Switch to ${themeMode === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${themeMode === 'light' ? 'dark' : 'light'} mode`}
            >
              {themeMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[var(--smile-line)] text-xs font-semibold text-[var(--smile-heading)] hover:bg-[var(--smile-hover)] transition"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--smile-green-text)]" />
              CMS
            </Link>

            <button
              type="button"
              className="xl:hidden p-2 rounded-md border border-[var(--smile-line)] text-[var(--smile-heading)] hover:bg-[var(--smile-hover)] cursor-pointer"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="xl:hidden border-t border-[var(--smile-line)] bg-[var(--smile-bg)] px-4 sm:px-8 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1"
          >
            {headerNav.map((item) => (
              <NavLink
                key={item._id || item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-md text-sm font-medium ${
                    isActive
                      ? 'bg-[var(--smile-btn-bg)] text-white'
                      : 'text-[var(--smile-ink)] hover:bg-[var(--smile-hover)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-md text-sm font-semibold text-[var(--smile-heading)] border border-[var(--smile-line)] sm:col-span-2 mt-1"
            >
              <ShieldCheck className="w-4 h-4 text-[var(--smile-green-text)]" />
              Admin CMS
            </Link>
          </nav>
        )}
      </header>

      {/* Top Announcements Ticker */}
      {tickerItems.length > 0 && (
        <div
          className="smile-ticker flex items-stretch bg-[var(--smile-ticker-bg)] text-[var(--smile-ink)] border-b border-[var(--smile-ticker-border)] text-sm"
          role="region"
          aria-label="Latest announcements"
        >
          <span className="flex-none flex items-center px-4 sm:px-8 py-2 bg-[var(--smile-green)] text-white font-display font-bold text-xs uppercase tracking-wider">
            Announcements
          </span>
          <div className="flex-1 overflow-hidden flex items-center">
            <div className="smile-ticker-track">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex flex-none" aria-hidden={dup === 1}>
                  {tickerItems.map((text, idx) => (
                    <span
                      key={`${dup}-${idx}`}
                      className="flex-none whitespace-nowrap px-6 py-2 font-semibold"
                    >
                      <span className="text-[var(--smile-green-text)] mr-2" aria-hidden="true">
                        ★
                      </span>
                      {text}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full">
        <Outlet />
      </main>

      {/* Full-Width Academic Footer */}
      <footer className="w-full bg-[#06122e] text-[#a9b9e0] border-t border-[#182d63]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div className="flex items-start gap-4">
              <img
                src={logoSrc}
                alt="SMILE Lab"
                className="h-14 w-auto bg-white rounded-md p-1.5 shrink-0"
              />
              <div>
                <h2 className="text-white font-display font-bold text-lg">
                  {settings?.labName || 'Signal and Medical Image Learning Lab'}
                </h2>
                <p className="text-xs text-[#8fa3d6] mt-1">
                  {settings?.institution || 'Dhirubhai Ambani University (formerly DA-IICT)'}
                </p>
                <p className="text-xs text-[#8fa3d6]">{settings?.location || 'Gandhinagar, Gujarat, India'}</p>
              </div>
            </div>

            <div>
              <h3 className="text-white font-display font-semibold text-sm mb-3">Navigation</h3>
              <ul className="grid grid-cols-2 gap-2 text-sm">
                {footerNav.map((item) => (
                  <li key={item._id || item.path}>
                    <Link to={item.path} className="hover:text-white transition">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="text-sm space-y-1.5">
              <h3 className="text-white font-display font-semibold text-sm mb-3">Lab Contact</h3>
              {settings?.contact?.email && (
                <p>
                  Email:{' '}
                  <a
                    href={`mailto:${settings.contact.email}`}
                    className="text-[#9be06a] hover:underline break-all"
                  >
                    {settings.contact.email}
                  </a>
                </p>
              )}
              {settings?.contact?.phone && (
                <p>
                  Phone:{' '}
                  <a href={`tel:${settings.contact.phone}`} className="text-white hover:underline">
                    {settings.contact.phone}
                  </a>
                </p>
              )}
              {settings?.contact?.address && (
                <p className="text-xs text-[#8fa3d6] leading-relaxed">{settings.contact.address}</p>
              )}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#162a5c] flex flex-wrap items-center justify-between gap-4 text-xs text-[#8fa3d6]">
            <span>
              {settings?.footer?.copyrightText ||
                '© 2026 Signal and Medical Image Learning Lab (SMILe), Dhirubhai Ambani University'}
            </span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 text-white hover:text-[#9be06a] transition cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              Back to top
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
