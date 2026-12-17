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

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--paper)] text-[var(--ink)] pb-20 md:pb-0">
      <header className="chrome-bar sticky top-0 z-30 border-b border-[var(--rule)]">
        <div className="app-container flex h-15 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-7">
            <Link
              to="/"
              className="flex shrink-0 items-center gap-2.5 text-[17px] font-bold tracking-tight text-[var(--ink)] no-underline"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <img
                src="/kof-192.png"
                alt=""
                width={26}
                height={26}
                className="h-[26px] w-[26px] shrink-0 rounded-[var(--radius-xs)] bg-[var(--paper-raised)] object-contain p-0.5"
              />
              <span>Kof Academy</span>
            </Link>

            <nav aria-label="Principal" className="hidden md:flex h-15 items-stretch gap-5">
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

          <div className="flex items-center gap-1 text-xs">
            <button
              type="button"
              onClick={toggleLargeFont}
              aria-label={messages.prefs.fontSize}
              aria-pressed={largeFont}
              title={messages.prefs.fontSize}
              className={`pressable inline-flex h-8 min-w-8 items-center justify-center rounded-[var(--radius-xs)] px-2 font-semibold cursor-pointer ${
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
              className="h-8 rounded-[var(--radius-xs)] bg-transparent px-1.5 text-xs font-semibold text-[var(--ink-2)] hover:bg-[var(--paper-well)] hover:text-[var(--ink)] cursor-pointer"
            >
              <option value="pt">PT</option>
              <option value="en">EN</option>
              <option value="es">ES</option>
            </select>

            <span aria-hidden="true" className="mx-1 h-4 w-px bg-[var(--rule)]" />

            <div role="group" aria-label={messages.prefs.theme} className="inline-flex items-center">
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

            <span aria-hidden="true" className="mx-1 hidden h-4 w-px bg-[var(--rule)] sm:inline-block" />

            <NavLink
              to="/dados"
              className={({ isActive }) =>
                `pressable inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-xs)] px-2 font-medium no-underline ${
                  isActive
                    ? 'bg-[var(--signal-tint)] text-[var(--signal)]'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--paper-well)] hover:text-[var(--ink)]'
                }`
              }
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{messages.nav.account}</span>
            </NavLink>
          </div>
        </div>
      </header>

      <main className="app-container flex-1 py-8 md:py-12">
        <Outlet />
      </main>

      <footer className="mt-16 border-t-2 border-[var(--rule-ink)] py-8 text-sm text-[var(--ink-muted)]">
        <div className="app-container flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link to="/curso" className="text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:underline">
              {messages.nav.course}
            </Link>
            <Link to="/projetos" className="text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:underline">
              {messages.nav.projects}
            </Link>
            <Link to="/dados" className="text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:underline">
              {messages.nav.account}
            </Link>
            <Link to="/creditos" className="text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:underline">
              {messages.nav.credits}
            </Link>
            <a
              href="https://koflang.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:underline"
            >
              <span>{messages.nav.officialKof}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
          <p className="m-0 text-xs text-[var(--ink-muted)]">{messages.footer.attribution}</p>
        </div>
      </footer>

      <nav
        aria-label="Navegação móvel"
        className="chrome-bar fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--rule)] px-1 pt-1 md:hidden"
        style={{ paddingBottom: 'max(6px, env(safe-area-inset-bottom))' }}
      >
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `pressable flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium no-underline ${
                isActive ? 'text-[var(--signal)]' : 'text-[var(--ink-muted)]'
              }`
            }
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
