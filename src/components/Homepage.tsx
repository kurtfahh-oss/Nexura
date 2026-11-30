import { useState, useMemo } from 'react';
import * as Icons from 'lucide-react';
import { Sparkles, ArrowRight, Clock, Plus, LayoutGrid, Wand2 } from 'lucide-react';
import { Navbar } from './Navbar';
import { CreateModal } from './CreateModal';
import { ProjectCard } from './ProjectCard';
import { TemplatePreview } from './TemplatePreview';
import { CATEGORIES } from '@/lib/categories';
import { TEMPLATES } from '@/lib/templates';
import { loadProjects, deleteProject, duplicateProject, updateProject, createProject } from '@/lib/projects';
import type { Project, View, CategoryKey } from '@/lib/types';

export function Homepage({
  view,
  onNavigate,
  onOpenProject,
}: {
  view: View;
  onNavigate: (v: View) => void;
  onOpenProject: (p: Project) => void;
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>(() => loadProjects());
  const [activeCat, setActiveCat] = useState<CategoryKey | 'all'>('all');
  const [search, setSearch] = useState('');

  const recents = useMemo(() => [...projects].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8), [projects]);

  const visibleTemplates = useMemo(() => {
    let list = TEMPLATES;
    if (activeCat !== 'all') list = list.filter((t) => t.category === activeCat);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((t) => t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
    }
    return list;
  }, [activeCat, search]);

  function refresh() {
    setProjects(loadProjects());
  }

  function handleOpen(p: Project) {
    onOpenProject(p);
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        view={view}
        onNavigate={onNavigate}
        onSearch={setSearch}
        onCreate={() => setCreateOpen(true)}
      />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-nexura-600 via-nexura-700 to-nexura-900 text-white px-6 sm:px-12 py-12 sm:py-16 mb-10 shadow-card">
          <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -right-32 bottom-0 w-80 h-80 rounded-full bg-amber-400/20 blur-3xl" />
          <div className="relative max-w-2xl animate-slideUp">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur">
              <Sparkles size={13} /> Built for creators
            </span>
            <h1 className="mt-4 text-4xl sm:text-6xl font-bold leading-[1.05] tracking-tight" style={{ fontFamily: 'Space Grotesk' }}>
              Design without limits.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-nexura-100 max-w-lg">
              Create thumbnails, posters, logos and more in a powerful, free editor right in your browser.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-white text-nexura-700 font-semibold shadow-float hover:scale-[1.02] active:scale-95 transition"
              >
                <Plus size={20} /> Create design
              </button>
              <button
                onClick={() => onNavigate('ai')}
                className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-white/15 backdrop-blur text-white font-semibold hover:bg-white/25 transition"
              >
                <Wand2 size={18} /> Explore AI Studio
              </button>
            </div>
          </div>
        </section>

        {/* Recent projects */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink-900" style={{ fontFamily: 'Space Grotesk' }}>
              <Clock size={20} className="text-nexura-600" /> Recent projects
            </h2>
            <button onClick={() => setCreateOpen(true)} className="text-sm font-medium text-nexura-600 hover:text-nexura-700">
              + New
            </button>
          </div>
          {recents.length === 0 ? (
            <EmptyState onCreate={() => setCreateOpen(true)} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {recents.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  onOpen={() => handleOpen(p)}
                  onRename={(name) => { updateProject(p.id, { name }); refresh(); }}
                  onDuplicate={() => { duplicateProject(p.id); refresh(); }}
                  onDelete={() => { deleteProject(p.id); refresh(); }}
                />
              ))}
            </div>
          )}
        </section>

        {/* Categories */}
        <section className="mb-12">
          <h2 className="flex items-center gap-2 text-xl font-bold text-ink-900 mb-4" style={{ fontFamily: 'Space Grotesk' }}>
            <LayoutGrid size={20} className="text-nexura-600" /> Design categories
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CATEGORIES.map((c) => {
              const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[c.icon] || Icons.Square;
              return (
                <button
                  key={c.key}
                  onClick={() => setCreateOpen(true)}
                  className={`group relative overflow-hidden rounded-2xl p-5 text-left text-white bg-gradient-to-br ${c.gradient} shadow-soft hover:shadow-card hover:-translate-y-0.5 transition`}
                >
                  <Icon size={28} className="mb-8 opacity-90" />
                  <p className="font-semibold text-sm leading-tight">{c.label}</p>
                  <p className="text-xs opacity-80 mt-0.5">{c.width}×{c.height}</p>
                  <ArrowRight size={18} className="absolute top-5 right-5 opacity-0 group-hover:opacity-80 group-hover:translate-x-0.5 transition" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Templates */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h2 className="text-xl font-bold text-ink-900" style={{ fontFamily: 'Space Grotesk' }}>Popular templates</h2>
            <div className="flex flex-wrap gap-1.5">
              <CatChip active={activeCat === 'all'} onClick={() => setActiveCat('all')}>All</CatChip>
              {CATEGORIES.map((c) => (
                <CatChip key={c.key} active={activeCat === c.key} onClick={() => setActiveCat(c.key)}>
                  {c.label}
                </CatChip>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {visibleTemplates.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  const p = createFromTemplate(t.id);
                  if (p) onOpenProject(p);
                }}
                className="group rounded-2xl overflow-hidden border border-ink-100 hover:border-nexura-300 hover:shadow-card transition text-left"
              >
                <div className="aspect-[4/3] bg-ink-50 overflow-hidden">
                  <TemplatePreview elements={t.build(t.width, t.height)} width={t.width} height={t.height} />
                </div>
                <div className="px-3 py-2.5 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink-800 truncate">{t.name}</p>
                    <p className="text-xs text-ink-400 capitalize">{t.category}</p>
                  </div>
                  <span className="text-xs font-medium text-nexura-600 opacity-0 group-hover:opacity-100 transition">Use →</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* AI Studio banner */}
        <section className="mb-6">
          <div className="relative overflow-hidden rounded-3xl border border-nexura-100 bg-gradient-to-br from-nexura-50 to-white p-6 sm:p-10">
            <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-nexura-100/60 blur-2xl" />
            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="max-w-lg">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-nexura-100 text-nexura-700 text-xs font-semibold">
                  <Sparkles size={13} /> AI Studio
                </span>
                <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-ink-900" style={{ fontFamily: 'Space Grotesk' }}>
                  Generate ideas, palettes & concepts
                </h3>
                <p className="mt-2 text-ink-600 text-sm sm:text-base">
                  Local design tools that spark creativity — no API key required.
                </p>
              </div>
              <button
                onClick={() => onNavigate('ai')}
                className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-nexura-600 text-white font-semibold shadow-soft hover:bg-nexura-700 active:scale-95 transition shrink-0"
              >
                Open AI Studio <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <CreateModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(p) => { setCreateOpen(false); onOpenProject(p); }}
      />
    </div>
  );

  function createFromTemplate(templateId: string) {
    const tpl = TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return null;
    const p = createProject({
      name: tpl.name,
      category: tpl.category,
      width: tpl.width,
      height: tpl.height,
      canvasData: JSON.stringify({ templateId, objects: tpl.build(tpl.width, tpl.height) }),
    });
    return p;
  }
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <button
      onClick={onCreate}
      className="w-full rounded-2xl border-2 border-dashed border-ink-200 hover:border-nexura-300 py-14 flex flex-col items-center gap-3 text-ink-400 hover:text-nexura-600 transition"
    >
      <div className="w-14 h-14 rounded-2xl bg-nexura-50 grid place-items-center">
        <Plus size={26} className="text-nexura-500" />
      </div>
      <p className="text-sm font-medium">No projects yet — create your first design</p>
    </button>
  );
}

function CatChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
        active ? 'bg-nexura-600 text-white' : 'bg-ink-50 text-ink-600 hover:bg-ink-100'
      }`}
    >
      {children}
    </button>
  );
}
