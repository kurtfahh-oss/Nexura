import { useState } from 'react';
import { X, Search } from 'lucide-react';
import { CATEGORIES } from '@/lib/categories';
import type { CategoryKey, Project } from '@/lib/types';
import { createProject } from '@/lib/projects';
import { TemplatePreview } from './TemplatePreview';
import { TEMPLATES } from '@/lib/templates';

const SIZES: { label: string; w: number; h: number }[] = [
  { label: 'Custom', w: 1080, h: 1080 },
  { label: 'Instagram Square', w: 1080, h: 1080 },
  { label: 'Instagram Story', w: 1080, h: 1920 },
  { label: 'YouTube Thumb', w: 1280, h: 720 },
  { label: 'Presentation', w: 1920, h: 1080 },
  { label: 'Poster', w: 1080, h: 1350 },
  { label: 'Logo', w: 800, h: 800 },
  { label: 'Wallpaper', w: 1920, h: 1080 },
];

export function CreateModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (p: Project) => void;
}) {
  const [tab, setTab] = useState<'blank' | 'templates'>('blank');
  const [name, setName] = useState('');
  const [cat, setCat] = useState<CategoryKey>('social');
  const [w, setW] = useState(1080);
  const [h, setH] = useState(1080);
  const [query, setQuery] = useState('');

  if (!open) return null;

  function handleCreateBlank() {
    const p = createProject({
      name: name.trim() || 'Untitled design',
      category: cat,
      width: w,
      height: h,
    });
    onCreated(p);
  }

  function handleCreateFromTemplate(templateId: string) {
    const tpl = TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const p = createProject({
      name: tpl.name,
      category: tpl.category,
      width: tpl.width,
      height: tpl.height,
      canvasData: JSON.stringify({ templateId, objects: tpl.build(tpl.width, tpl.height) }),
    });
    onCreated(p);
  }

  const filteredTemplates = TEMPLATES.filter((t) =>
    t.name.toLowerCase().includes(query.toLowerCase()) ||
    t.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-900/40 backdrop-blur-sm animate-fadeIn" onClick={onClose}>
      <div
        className="bg-white rounded-3xl shadow-float w-full max-w-3xl max-h-[88vh] flex flex-col animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink-50">
          <h2 className="text-lg font-bold text-ink-900" style={{ fontFamily: 'Space Grotesk' }}>Create a new design</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-ink-50 transition">
            <X size={20} className="text-ink-500" />
          </button>
        </div>

        <div className="px-6 pt-4">
          <div className="inline-flex p-1 bg-ink-50 rounded-full text-sm font-medium">
            <TabBtn active={tab === 'blank'} onClick={() => setTab('blank')}>Blank canvas</TabBtn>
            <TabBtn active={tab === 'templates'} onClick={() => setTab('templates')}>Templates</TabBtn>
          </div>
        </div>

        <div className="overflow-y-auto px-6 py-5 scroll-thin flex-1">
          {tab === 'blank' ? (
            <div className="space-y-5">
              <Field label="Design name">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My awesome design"
                  className="w-full h-11 px-4 rounded-xl border border-ink-200 focus:border-nexura-400 focus:ring-2 focus:ring-nexura-100 outline-none text-sm"
                />
              </Field>

              <Field label="Category">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.key}
                      onClick={() => { setCat(c.key); setW(c.width); setH(c.height); }}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border transition ${
                        cat === c.key
                          ? 'border-nexura-400 bg-nexura-50 text-nexura-700'
                          : 'border-ink-200 text-ink-600 hover:border-ink-300'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Size (px)">
                <div className="flex items-center gap-3">
                  <input type="number" value={w} onChange={(e) => setW(+e.target.value || 100)} className="w-28 h-11 px-3 rounded-xl border border-ink-200 focus:border-nexura-400 outline-none text-sm" />
                  <span className="text-ink-400">×</span>
                  <input type="number" value={h} onChange={(e) => setH(+e.target.value || 100)} className="w-28 h-11 px-3 rounded-xl border border-ink-200 focus:border-nexura-400 outline-none text-sm" />
                </div>
              </Field>

              <Field label="Quick sizes">
                <div className="flex flex-wrap gap-2">
                  {SIZES.map((s) => (
                    <button
                      key={s.label}
                      onClick={() => { setW(s.w); setH(s.h); }}
                      className="px-3 py-1.5 rounded-full text-xs font-medium bg-ink-50 hover:bg-ink-100 text-ink-700 transition"
                    >
                      {s.label} <span className="text-ink-400">{s.w}×{s.h}</span>
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          ) : (
            <div>
              <div className="relative mb-4">
                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search templates…"
                  className="w-full h-11 pl-11 pr-4 rounded-xl bg-ink-50 border border-transparent focus:border-nexura-300 focus:bg-white outline-none text-sm"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredTemplates.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleCreateFromTemplate(t.id)}
                    className="group rounded-2xl overflow-hidden border border-ink-100 hover:border-nexura-300 hover:shadow-card transition text-left"
                  >
                    <div className="aspect-[4/3] bg-ink-50 overflow-hidden">
                      <TemplatePreview elements={t.build(t.width, t.height)} width={t.width} height={t.height} />
                    </div>
                    <div className="px-3 py-2">
                      <p className="text-sm font-semibold text-ink-800 truncate">{t.name}</p>
                      <p className="text-xs text-ink-400 capitalize">{t.category}</p>
                    </div>
                  </button>
                ))}
                {filteredTemplates.length === 0 && (
                  <p className="col-span-full text-center text-sm text-ink-400 py-10">No templates match your search.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {tab === 'blank' && (
          <div className="px-6 py-4 border-t border-ink-50 flex justify-end gap-2">
            <button onClick={onClose} className="h-11 px-5 rounded-xl text-sm font-medium text-ink-600 hover:bg-ink-50 transition">Cancel</button>
            <button
              onClick={handleCreateBlank}
              className="h-11 px-6 rounded-xl bg-nexura-600 hover:bg-nexura-700 text-white text-sm font-semibold shadow-soft transition active:scale-95"
            >
              Create design
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full transition ${active ? 'bg-white shadow-soft text-nexura-700' : 'text-ink-500'}`}
    >
      {children}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wide mb-2">{label}</label>
      {children}
    </div>
  );
}
