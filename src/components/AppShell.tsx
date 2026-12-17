import {
  BarChart3,
  BookMarked,
  BookOpen,
  Code2,
  Database,
  ExternalLink,
  Home,
  Monitor,
  Moon,
  Sun,
} from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useLocale } from '@/app/LocaleContext';
import { useTheme } from '@/app/ThemeContext';
import type { Locale, ThemePreference } from '@/core/types';

export function AppShell() {
  const { locale, messages, setLocale } = useLocale();
  const { theme, largeFont, setTheme, toggleLargeFont } = useTheme();

  const navItems = [
    { to: '/', label: messages.nav.home, icon: Home, end: true },
    { to: '/curso', label: messages.nav.course, icon: BookOpen },
    { to: '/lab', label: messages.nav.lab, icon: Code2 },
    { to: '/progresso', label: messages.nav.progress, icon: BarChart3 },
    { to: '/caderno', label: messages.nav.notebook, icon: BookMarked },
  ];

  const themeOptions: Array<{ id: ThemePreference; label: string; icon: typeof Sun }> = [
    { id: 'light', label: messages.prefs.themeLight, icon: Sun },
    { id: 'system', label: messages.prefs.themeSystem, icon: Monitor },
    { id: 'dark', label: messages.prefs.themeDark, icon: Moon },
  ];

  const currentThemeOpt = themeOptions.find((t) => t.id === theme) ?? themeOptions[1];
  const CurrentThemeIcon = currentThemeOpt.icon;

  const cycleTheme = () => {
    const order: ThemePreference[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  };

  const a11yCopy = {
    pt: {
      skipToContent: 'Pular para o conteúdo principal',
      primaryNav: 'Navegação principal',
      mobileNav: 'Navegação móvel',
    },
    en: {
      skipToContent: 'Skip to main content',
      primaryNav: 'Primary navigation',
      mobileNav: 'Mobile navigation',
    },
    es: {
      skipToContent: 'Saltar al contenido principal',
      primaryNav: 'Navegación principal',
      mobileNav: 'Navegación móvil',
    },
  }[locale];

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--paper)] text-[var(--ink)] pb-20 md:pb-0">
      <a href="#main-content" className="skip-link">
        {a11yCopy.skipToContent}
      </a>
      <header className="chrome-bar sticky top-0 z-30 border-b border-[var(--rule)]">
        <div className="app-container flex h-14 items-center justify-between gap-2 sm:h-15 sm:gap-4">
          <div className="flex min-w-0 items-center gap-6 lg:gap-8">
            <Link
              to="/"
              className="flex shrink-0 items-center gap-2 text-[15px] font-bold tracking-tight text-[var(--ink)] no-underline sm:gap-2.5 sm:text-[17px]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <img
                src="/kof-192.png"
                alt=""
                width={26}
                height={26}
                className="h-6 w-6 shrink-0 rounded-[var(--radius-xs)] bg-[var(--paper-raised)] object-contain p-0.5 sm:h-[26px] sm:w-[26px]"
              />
              <span className="truncate">Kof Academy</span>
            </Link>

            <nav aria-label={a11yCopy.primaryNav} className="hidden md:flex h-15 items-stretch gap-5 lg:gap-6">
              {navItems.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `inline-flex items-center border-b-2 text-sm font-medium no-underline transition-colors ${
                      isActive
                        ? 'border-[var(--signal)] text-[var(--ink)]'
                        : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
              <NavLink
                to="/projetos"
                className={({ isActive }) =>
                  `inline-flex items-center border-b-2 text-sm font-medium no-underline transition-colors ${
                    isActive
                      ? 'border-[var(--signal)] text-[var(--ink)]'
                      : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`
                }
              >
                {messages.nav.projects}
              </NavLink>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1 text-xs">
            <button
              type="button"
              onClick={toggleLargeFont}
              aria-label={messages.prefs.fontSize}
              aria-pressed={largeFont}
              title={messages.prefs.fontSize}
              className={`pressable inline-flex h-9 min-w-9 items-center justify-center rounded-[var(--radius-xs)] px-2 font-semibold cursor-pointer sm:h-8 sm:min-w-8 ${
                largeFont
                  ? 'bg-[var(--signal-tint)] text-[var(--signal)]'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--paper-well)] hover:text-[var(--ink)]'
              }`}
            >
              Aa
            </button>

            <select
              aria-label={messages.prefs.language}
              value={locale}
              onChange={(event) => setLocale(event.target.value as Locale)}
              className="h-9 rounded-[var(--radius-xs)] bg-transparent px-1.5 text-xs font-semibold text-[var(--ink-2)] hover:bg-[var(--paper-well)] hover:text-[var(--ink)] cursor-pointer sm:h-8"
              style={{ fontSize: '12px' }}
            >
              <option value="pt">PT</option>
              <option value="en">EN</option>
              <option value="es">ES</option>
            </select>

            <span aria-hidden="true" className="mx-0.5 hidden h-4 w-px bg-[var(--rule)] sm:inline-block" />

            {/* Compact single cycle button on narrow phones (<640px) */}
            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`${messages.prefs.theme}: ${currentThemeOpt.label}`}
              title={`${messages.prefs.theme}: ${currentThemeOpt.label}`}
              className="pressable inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] text-[var(--ink-2)] hover:bg-[var(--paper-well)] hover:text-[var(--ink)] cursor-pointer sm:hidden"
            >
              <CurrentThemeIcon className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Full 3-way theme toggle on tablet/desktop */}
            <div role="group" aria-label={messages.prefs.theme} className="hidden sm:inline-flex items-center">
              {themeOptions.map(({ id, label, icon: Icon }) => {
                const active = theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTheme(id)}
                    aria-label={label}
                    aria-pressed={active}
                    title={label}
                    className={`pressable inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] cursor-pointer ${
                      active
                        ? 'bg-[var(--paper-well)] text-[var(--ink)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <span aria-hidden="true" className="mx-0.5 hidden h-4 w-px bg-[var(--rule)] sm:inline-block" />

            <NavLink
              to="/dados"
              aria-label={messages.nav.account}
              className={({ isActive }) =>
                `pressable inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-[var(--radius-xs)] px-2 font-medium no-underline sm:h-8 ${
                  isActive
                    ? 'bg-[var(--signal-tint)] text-[var(--signal)]'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--paper-well)] hover:text-[var(--ink)]'
                }`
              }
            >
              <Database className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{messages.nav.account}</span>
            </NavLink>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="app-container flex-1 py-6 focus:outline-none sm:py-8 md:py-10">
        <Outlet />
      </main>

      <footer className="mt-12 border-t-2 border-[var(--rule-ink)] py-7 text-sm text-[var(--ink-muted)] md:mt-16">
        <div className="app-container flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/curso" className="py-1 text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:underline">
              {messages.nav.course}
            </Link>
            <Link to="/projetos" className="py-1 text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:underline">
              {messages.nav.projects}
            </Link>
            <Link to="/dados" className="py-1 text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:underline">
              {messages.nav.account}
            </Link>
            <Link to="/creditos" className="py-1 text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:underline">
              {messages.nav.credits}
            </Link>
            <a
              href="https://koflang.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 py-1 text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:underline"
            >
              <span>{messages.nav.officialKof}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
          <p className="m-0 text-xs text-[var(--ink-muted)]">{messages.footer.attribution}</p>
        </div>
      </footer>

      <nav
        aria-label={a11yCopy.mobileNav}
        className="mobile-dock chrome-bar fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--rule)] px-1 pt-1 md:hidden"
        style={{ paddingBottom: 'max(6px, env(safe-area-inset-bottom))' }}
      >
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `pressable flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium no-underline ${
                isActive ? 'text-[var(--signal)] font-semibold' : 'text-[var(--ink-muted)]'
              }`
            }
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span className="truncate max-w-full px-0.5">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
