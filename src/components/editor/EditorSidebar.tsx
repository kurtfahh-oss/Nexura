import { useRef, useState } from 'react';
import {
  LayoutTemplate, Shapes, Type, Image as ImageIcon, Palette, FolderOpen,
  Square, Circle as CircleIcon, Triangle as TriangleIcon, Minus,
  Heading, Pilcrow, PilcrowSquare, Smile, Upload, Plus, Sparkles,
} from 'lucide-react';
import { TemplatePreview } from '../TemplatePreview';
import { TEMPLATES } from '@/lib/templates';
import { CATEGORIES } from '@/lib/categories';
import type { Project, CategoryKey } from '@/lib/types';
import { ProjectCard } from '../ProjectCard';
import { loadProjects, deleteProject, duplicateProject, updateProject } from '@/lib/projects';

type Tab = 'templates' | 'elements' | 'text' | 'uploads' | 'backgrounds' | 'projects';

export function EditorSidebar({
  tab,
  setTab,
  onAddRect,
  onAddCircle,
  onAddTriangle,
  onAddLine,
  onAddHeading,
  onAddSubheading,
  onAddBody,
  onAddSticker,
  onUpload,
  onSetBackground,
  bgColor,
  onApplyTemplate,
  projects,
  currentProjectId,
  onOpenProject,
  onNewProject,
  swatches,
  stickers,
}: {
  tab: Tab;
  setTab: (t: Tab) => void;
  onAddRect: () => void;
  onAddCircle: () => void;
  onAddTriangle: () => void;
  onAddLine: () => void;
  onAddHeading: () => void;
  onAddSubheading: () => void;
  onAddBody: () => void;
  onAddSticker: (s: string) => void;
  onUpload: (f: File) => void;
  onSetBackground: (c: string) => void;
  bgColor: string;
  onApplyTemplate: (id: string) => void;
  projects: Project[];
  currentProjectId: string;
  onOpenProject: (id: string) => void;
  onNewProject: () => void;
  swatches: string[];
  stickers: string[];
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [tplCat, setTplCat] = useState<CategoryKey | 'all'>('all');
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);
  const projectList = refreshKey ? loadProjects() : projects;

  const filtered = tplCat === 'all' ? TEMPLATES : TEMPLATES.filter((t) => t.category === tplCat);

  return (
    <div className="flex h-full bg-white border-r border-ink-100">
      {/* icon rail */}
      <nav className="w-16 sm:w-20 shrink-0 border-r border-ink-100 py-2 flex flex-col gap-1 items-stretch px-1.5 overflow-y-auto scroll-thin">
        <RailBtn icon={<LayoutTemplate size={20} />} label="Templates" active={tab === 'templates'} onClick={() => setTab('templates')} />
        <RailBtn icon={<Shapes size={20} />} label="Elements" active={tab === 'elements'} onClick={() => setTab('elements')} />
        <RailBtn icon={<Type size={20} />} label="Text" active={tab === 'text'} onClick={() => setTab('text')} />
        <RailBtn icon={<ImageIcon size={20} />} label="Uploads" active={tab === 'uploads'} onClick={() => setTab('uploads')} />
        <RailBtn icon={<Palette size={20} />} label="Background" active={tab === 'backgrounds'} onClick={() => setTab('backgrounds')} />
        <RailBtn icon={<FolderOpen size={20} />} label="Projects" active={tab === 'projects'} onClick={() => setTab('projects')} />
      </nav>

      {/* panel */}
      <div className="w-56 sm:w-72 shrink-0 overflow-y-auto scroll-thin p-4">
        {tab === 'templates' && (
          <div>
            <h3 className="text-sm font-bold text-ink-900 mb-3" style={{ fontFamily: 'Space Grotesk' }}>Templates</h3>
            <div className="flex flex-wrap gap-1.5 mb-3">
              <Chip active={tplCat === 'all'} onClick={() => setTplCat('all')}>All</Chip>
              {CATEGORIES.map((c) => (
                <Chip key={c.key} active={tplCat === c.key} onClick={() => setTplCat(c.key)}>{c.label.split(' ')[0]}</Chip>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {filtered.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onApplyTemplate(t.id)}
                  className="group rounded-lg overflow-hidden border border-ink-100 hover:border-nexura-300 hover:shadow-soft transition"
                >
                  <div className="aspect-[4/3] bg-ink-50 overflow-hidden">
                    <TemplatePreview elements={t.build(t.width, t.height)} width={t.width} height={t.height} />
                  </div>
                  <p className="text-[11px] font-medium text-ink-600 truncate px-1.5 py-1">{t.name}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'elements' && (
          <div>
            <h3 className="text-sm font-bold text-ink-900 mb-3" style={{ fontFamily: 'Space Grotesk' }}>Elements</h3>
            <div className="grid grid-cols-3 gap-2">
              <ShapeTile icon={<Square size={26} />} label="Rect" onClick={onAddRect} />
              <ShapeTile icon={<CircleIcon size={26} />} label="Circle" onClick={onAddCircle} />
              <ShapeTile icon={<TriangleIcon size={26} />} label="Triangle" onClick={onAddTriangle} />
              <ShapeTile icon={<Minus size={26} />} label="Line" onClick={onAddLine} />
            </div>
            <h4 className="text-xs font-semibold text-ink-500 uppercase mt-5 mb-2">Stickers</h4>
            <div className="grid grid-cols-4 gap-2">
              {stickers.map((s) => (
                <button
                  key={s}
                  onClick={() => onAddSticker(s)}
                  className="aspect-square rounded-lg bg-ink-50 hover:bg-nexura-50 grid place-items-center text-2xl transition"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'text' && (
          <div>
            <h3 className="text-sm font-bold text-ink-900 mb-3" style={{ fontFamily: 'Space Grotesk' }}>Text</h3>
            <div className="space-y-2">
              <TextTile onClick={onAddHeading} icon={<Heading size={18} />} label="Add a heading" sample="Heading" size="text-2xl font-bold" />
              <TextTile onClick={onAddSubheading} icon={<Pilcrow size={18} />} label="Add a subheading" sample="Subheading" size="text-lg font-semibold" />
              <TextTile onClick={onAddBody} icon={<PilcrowSquare size={18} />} label="Add body text" sample="Body text" size="text-sm" />
            </div>
            <button
              onClick={onAddHeading}
              className="mt-3 w-full h-10 rounded-xl bg-nexura-50 hover:bg-nexura-100 text-nexura-700 text-sm font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Plus size={16} /> Add text box
            </button>
          </div>
        )}

        {tab === 'uploads' && (
          <div>
            <h3 className="text-sm font-bold text-ink-900 mb-3" style={{ fontFamily: 'Space Grotesk' }}>Uploads</h3>
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full rounded-xl border-2 border-dashed border-ink-200 hover:border-nexura-300 py-8 flex flex-col items-center gap-2 text-ink-400 hover:text-nexura-600 transition"
            >
              <Upload size={24} />
              <span className="text-sm font-medium">Upload image</span>
              <span className="text-xs">PNG, JPG, GIF</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUpload(f);
                e.target.value = '';
              }}
            />
          </div>
        )}

        {tab === 'backgrounds' && (
          <div>
            <h3 className="text-sm font-bold text-ink-900 mb-3" style={{ fontFamily: 'Space Grotesk' }}>Background</h3>
            <div className="flex items-center gap-2 mb-3">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => onSetBackground(e.target.value)}
                className="w-12 h-10 rounded-lg border border-ink-200 cursor-pointer"
              />
              <input
                value={bgColor}
                onChange={(e) => onSetBackground(e.target.value)}
                className="flex-1 h-10 px-3 rounded-lg border border-ink-200 text-sm font-mono outline-none focus:border-nexura-400"
              />
            </div>
            <div className="grid grid-cols-5 gap-2">
              {swatches.map((c) => (
                <button
                  key={c}
                  onClick={() => onSetBackground(c)}
                  className="aspect-square rounded-lg border border-ink-100 hover:scale-105 transition shadow-sm"
                  style={{ background: c }}
                  title={c}
                />
              ))}
            </div>
            <h4 className="text-xs font-semibold text-ink-500 uppercase mt-5 mb-2">Gradients</h4>
            <div className="grid grid-cols-2 gap-2">
              {GRADIENTS.map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    // set background as gradient via canvas color (fabric v5 supports gradient objects, but keep simple: pick first color)
                    onSetBackground(g.split(',')[0].replace('linear-gradient(', '').trim());
                  }}
                  className="h-14 rounded-xl border border-ink-100 hover:scale-[1.02] transition"
                  style={{ background: g }}
                />
              ))}
            </div>
          </div>
        )}

        {tab === 'projects' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-ink-900" style={{ fontFamily: 'Space Grotesk' }}>Projects</h3>
              <button onClick={onNewProject} className="text-nexura-600 hover:text-nexura-700 p-1 rounded-lg hover:bg-nexura-50">
                <Plus size={18} />
              </button>
            </div>
            <div className="space-y-3">
              {projectList.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  onOpen={() => onOpenProject(p.id)}
                  onRename={(name) => { updateProject(p.id, { name }); refresh(); }}
                  onDuplicate={() => { duplicateProject(p.id); refresh(); }}
                  onDelete={() => { deleteProject(p.id); refresh(); }}
                />
              ))}
              {projectList.length === 0 && (
                <p className="text-sm text-ink-400 text-center py-6">No projects yet.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const GRADIENTS = [
  'linear-gradient(135deg,#7c3aed,#fbbf24)',
  'linear-gradient(135deg,#0ea5e9,#7c3aed)',
  'linear-gradient(135deg,#ec4899,#f97316)',
  'linear-gradient(135deg,#10b981,#06b6d4)',
  'linear-gradient(135deg,#18181d,#52525a)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
];

function RailBtn({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 py-2.5 rounded-xl text-[10px] font-medium transition ${
        active ? 'bg-nexura-50 text-nexura-700' : 'text-ink-500 hover:bg-ink-50'
      }`}
    >
      {icon}
      <span className="hidden sm:block">{label}</span>
    </button>
  );
}

function ShapeTile({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="aspect-square rounded-xl bg-ink-50 hover:bg-nexura-50 text-ink-600 hover:text-nexura-600 flex flex-col items-center justify-center gap-1 transition"
    >
      {icon}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

function TextTile({ onClick, icon, label, sample, size }: { onClick: () => void; icon: React.ReactNode; label: string; sample: string; size: string }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-3 rounded-xl border border-ink-100 hover:border-nexura-300 hover:bg-nexura-50/40 transition text-left"
    >
      <span className="text-ink-400 shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-ink-500">{label}</p>
        <p className={`${size} text-ink-900 truncate`}>{sample}</p>
      </div>
    </button>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition ${
        active ? 'bg-nexura-600 text-white' : 'bg-ink-50 text-ink-600 hover:bg-ink-100'
      }`}
    >
      {children}
    </button>
  );
}

// keep Sparkles import used to satisfy lint in case of future use
void Sparkles;
