import { useEffect, useRef, useState } from 'react';
import {
  FolderGit2, FlaskConical, ShieldAlert, User, Users, Terminal, Search, Bell, Radio, ChevronLeft, LogOut, X, CheckCheck,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { SecReposPage } from '@/pages/SecRepos';
import { SandboxPage } from '@/pages/Sandbox';
import { CvePage } from '@/pages/CveTracker';
import { ProfilePage } from '@/pages/Profile';
import { SecOpsPage } from '@/pages/SecOps';
import { SeverityBadge } from '@/components/ui';
import type { Severity } from '@/lib/types';
import { cn } from '@/lib/utils';

type Tab = 'repos' | 'sandbox' | 'cve' | 'ops' | 'profile';

const NAV: { id: Tab; label: string; icon: typeof FolderGit2; hint: string }[] = [
  { id: 'repos', label: 'SecRepos', icon: FolderGit2, hint: 'репозитории безопасности' },
  { id: 'sandbox', label: 'Sandbox', icon: FlaskConical, hint: 'изолированный запуск' },
  { id: 'cve', label: 'CVE Tracker', icon: ShieldAlert, hint: 'уязвимости и эксплойты' },
  { id: 'ops', label: 'SecOps', icon: Users, hint: 'CTF и CVD' },
  { id: 'profile', label: 'Профиль', icon: User, hint: 'репутация и верификация' },
];

interface Notice { id: string; title: string; severity: Severity; published: string | null }

function App() {
  const [tab, setTab] = useState<Tab>('repos');
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [sandboxSeed, setSandboxSeed] = useState<{ file: string; n: number } | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [unread, setUnread] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const { user, profile, openAuth, signOut } = useAuth();
  const label = profile?.handle ?? user?.email ?? '';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase
        .from('cves')
        .select('id, title, severity, published')
        .order('published', { ascending: false })
        .limit(6);
      if (!active) return;
      const rows = (data ?? []) as Notice[];
      setNotices(rows);
      setUnread(rows.length);
    })();
    return () => { active = false; };
  }, []);

  const openSandbox = (fileName?: string) => {
    setSandboxSeed((s) => ({ file: fileName ?? 'repo', n: (s?.n ?? 0) + 1 }));
    setTab('sandbox');
  };

  const runGlobalSearch = (value: string) => {
    setSearch(value);
    if (tab !== 'repos') setTab('repos');
  };

  return (
    <div className="flex min-h-screen bg-void font-sans">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-20 flex flex-col border-r border-line bg-panel transition-all duration-300',
          collapsed ? 'w-14' : 'w-56',
        )}
      >
        <div className="flex h-14 items-center gap-2 border-b border-line px-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-neon-700 bg-neon-900/40 shadow-glow-sm">
            <Terminal size={15} className="text-neon-400" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate font-mono text-sm font-bold tracking-wide text-zinc-100">
                BLACK<span className="text-neon-400">REPO</span>
              </div>
              <div className="font-mono text-[9px] uppercase tracking-widest text-zinc-600">security platform</div>
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-1 p-2">
          {NAV.map((n) => {
            const active = tab === n.id;
            return (
              <button
                key={n.id}
                onClick={() => setTab(n.id)}
                title={n.label}
                className={cn(
                  'group flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 font-mono text-xs transition-all duration-150',
                  active
                    ? 'bg-neon-900/40 text-neon-300 shadow-glow-sm'
                    : 'text-zinc-500 hover:bg-raise hover:text-zinc-300',
                )}
              >
                <n.icon size={15} className={cn('shrink-0', active && 'drop-shadow-[0_0_4px_rgba(0,230,92,0.6)]')} />
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left">{n.label}</span>
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-neon-400 animate-pulse" />}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-line p-2">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 font-mono text-[11px] text-zinc-600 transition-colors hover:text-neon-400"
          >
            <ChevronLeft size={13} className={cn('transition-transform duration-300', collapsed && 'rotate-180')} />
            {!collapsed && 'свернуть'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className={cn('flex min-h-screen flex-1 flex-col transition-all duration-300', collapsed ? 'pl-14' : 'pl-56')}>
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-line bg-panel/90 px-5 backdrop-blur">
          <div className="flex items-center gap-2 font-mono text-xs text-zinc-500">
            <Radio size={13} className="text-neon-500 animate-pulse" />
            <span>node: eu-west-3</span>
            <span className="text-line">|</span>
            <span className="text-neon-400">tls 1.3</span>
          </div>
          <div className="relative ml-auto hidden w-64 md:block">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
            <input
              ref={searchRef}
              value={search}
              onChange={(e) => runGlobalSearch(e.target.value)}
              placeholder="глобальный поиск... (Ctrl+K)"
              className="w-full rounded-sm border border-line bg-void py-1.5 pl-8 pr-8 font-mono text-[11px] text-zinc-300 placeholder:text-zinc-700 outline-none transition-colors focus:border-neon-700"
            />
            {search && (
              <button onClick={() => setSearch('')} title="Очистить" className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-600 transition-colors hover:text-neon-400">
                <X size={12} />
              </button>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Уведомления"
              className="relative text-zinc-500 transition-colors hover:text-neon-400"
            >
              <Bell size={15} />
              {unread > 0 && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-crimson" />}
            </button>
            {notifOpen && (
              <>
                <button aria-label="Закрыть" className="fixed inset-0 z-30 cursor-default" onClick={() => setNotifOpen(false)} />
                <div className="absolute right-0 top-8 z-40 w-80 rounded-md border border-line bg-panel shadow-glow animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-line px-3 py-2">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">Уведомления</span>
                    {unread > 0 && (
                      <button onClick={() => setUnread(0)} className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-500 transition-colors hover:text-neon-400">
                        <CheckCheck size={11} /> прочитано
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto scrollbar-thin">
                    {notices.length === 0 ? (
                      <div className="px-3 py-6 text-center font-mono text-[11px] text-zinc-600">уведомлений нет</div>
                    ) : (
                      notices.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => { setTab('cve'); setNotifOpen(false); }}
                          className="flex w-full items-start gap-2 border-b border-line/50 px-3 py-2 text-left transition-colors last:border-0 hover:bg-raise"
                        >
                          <span className="mt-0.5"><SeverityBadge severity={n.severity} /></span>
                          <span className="min-w-0">
                            <span className="block truncate font-mono text-xs text-neon-300">{n.id}</span>
                            <span className="block truncate text-[11px] text-zinc-400">{n.title}</span>
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTab('profile')}
                className="flex items-center gap-2 rounded-sm border border-line bg-raise px-2 py-1 font-mono text-xs text-zinc-300 transition-colors hover:border-neon-700"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded bg-neon-900/60 font-bold text-neon-400">
                  {label[0]?.toUpperCase() ?? 'U'}
                </span>
                <span className="max-w-[120px] truncate">{label}</span>
              </button>
              <button onClick={() => void signOut()} title="Выйти" className="text-zinc-500 transition-colors hover:text-crimson">
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <button
              onClick={openAuth}
              className="rounded-sm border border-neon-600 bg-neon-600/15 px-3 py-1.5 font-mono text-xs text-neon-300 shadow-glow-sm transition-colors hover:bg-neon-600/25"
            >
              Войти / Регистрация
            </button>
          )}
        </header>

        <main className="flex-1 p-5">
          <div className="mx-auto max-w-[1400px]">
            {tab === 'repos' && <SecReposPage search={search} onSearch={setSearch} onOpenSandbox={openSandbox} />}
            {tab === 'sandbox' && <SandboxPage seed={sandboxSeed} />}
            {tab === 'cve' && <CvePage />}
            {tab === 'ops' && <SecOpsPage />}
            {tab === 'profile' && <ProfilePage />}
          </div>
        </main>

        <footer className="border-t border-line px-5 py-2 font-mono text-[10px] text-zinc-700">
          BLACKREPO // research use only · все запуски изолированы · Coordinated Disclosure enforced
        </footer>
      </div>
    </div>
  );
}

export default App;
