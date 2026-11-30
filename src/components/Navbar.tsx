import { useState, useRef, useEffect } from 'react';
import { Search, Plus, Sparkles, User, ChevronDown, Settings, FolderOpen, LogOut } from 'lucide-react';
import { Logo } from './Logo';
import type { View } from '@/lib/types';

export function Navbar({
  view,
  onNavigate,
  onSearch,
  onCreate,
}: {
  view: View;
  onNavigate: (v: View) => void;
  onSearch: (q: string) => void;
  onCreate: () => void;
}) {
  const [q, setQ] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-ink-100">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center gap-3 sm:gap-5">
        <button onClick={() => onNavigate('home')} className="shrink-0 hover:opacity-80 transition">
          <Logo />
        </button>

        <div className="hidden md:flex items-center gap-1 text-sm">
          <NavLink active={view === 'home'} onClick={() => onNavigate('home')}>Home</NavLink>
          <NavLink active={view === 'ai'} onClick={() => onNavigate('ai')}>
            <Sparkles size={15} className="inline -mt-0.5 mr-1 text-nexura-600" />
            AI Studio
          </NavLink>
        </div>

        <div className="flex-1 max-w-xl mx-auto hidden sm:block">
          <div className="relative">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSearch(q)}
              placeholder="Search templates, tools…"
              className="w-full h-10 pl-11 pr-4 rounded-full bg-ink-50 border border-transparent focus:border-nexura-300 focus:bg-white focus:ring-2 focus:ring-nexura-100 outline-none text-sm transition"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={onCreate}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 sm:px-4 rounded-full bg-nexura-600 hover:bg-nexura-700 active:scale-95 text-white text-sm font-semibold shadow-soft transition"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Create design</span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-1.5 h-10 pl-1 pr-2 rounded-full hover:bg-ink-50 transition"
            >
              <span className="grid place-items-center w-8 h-8 rounded-full bg-gradient-to-br from-nexura-400 to-nexura-700 text-white text-sm font-bold">
                N
              </span>
              <ChevronDown size={16} className="text-ink-400" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-float border border-ink-100 py-2 animate-scaleIn origin-top-right">
                <div className="px-4 py-2 border-b border-ink-50">
                  <p className="text-sm font-semibold text-ink-900">Nexura Creator</p>
                  <p className="text-xs text-ink-400">Free plan · Local storage</p>
                </div>
                <MenuItem icon={<FolderOpen size={16} />} label="My projects" onClick={() => { onNavigate('home'); setMenuOpen(false); }} />
                <MenuItem icon={<Sparkles size={16} />} label="AI Studio" onClick={() => { onNavigate('ai'); setMenuOpen(false); }} />
                <MenuItem icon={<Settings size={16} />} label="Settings" />
                <div className="my-1 border-t border-ink-50" />
                <MenuItem icon={<LogOut size={16} />} label="Sign out" />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function NavLink({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
        active ? 'text-nexura-700 bg-nexura-50' : 'text-ink-600 hover:text-ink-900 hover:bg-ink-50'
      }`}
    >
      {children}
    </button>
  );
}

function MenuItem({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-ink-700 hover:bg-ink-50 transition"
    >
      <span className="text-ink-400">{icon}</span>
      {label}
    </button>
  );
}

export { User };
