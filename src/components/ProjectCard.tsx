import { MoreVertical, Copy, Trash2, Pencil, FolderOpen } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { Project } from '@/lib/types';
import { TemplatePreview } from './TemplatePreview';

export function ProjectCard({
  project,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
}: {
  project: Project;
  onOpen: () => void;
  onRename: (name: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(project.name);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenu(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (renaming) inputRef.current?.focus();
  }, [renaming]);

  function renderThumb() {
    if (project.thumbnail) {
      return <img src={project.thumbnail} alt={project.name} className="w-full h-full object-cover" />;
    }
    if (project.canvasData) {
      try {
        const data = JSON.parse(project.canvasData);
        if (data.objects && Array.isArray(data.objects)) {
          return <TemplatePreview elements={data.objects} width={project.width} height={project.height} />;
        }
      } catch {
        /* ignore */
      }
    }
    return (
      <div className="w-full h-full grid place-items-center bg-gradient-to-br from-nexura-50 to-nexura-100 text-nexura-400">
        <FolderOpen size={40} />
      </div>
    );
  }

  return (
    <div className="group relative rounded-2xl overflow-hidden border border-ink-100 hover:border-nexura-300 hover:shadow-card transition bg-white">
      <button onClick={onOpen} className="block w-full aspect-[4/3] overflow-hidden">
        {renderThumb()}
      </button>
      <div className="px-3 py-2.5 flex items-center justify-between gap-2">
        {renaming ? (
          <input
            ref={inputRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => { onRename(name.trim() || project.name); setRenaming(false); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { onRename(name.trim() || project.name); setRenaming(false); } }}
            className="flex-1 min-w-0 text-sm font-medium border border-nexura-300 rounded px-1.5 py-0.5 outline-none"
          />
        ) : (
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink-800 truncate">{project.name}</p>
            <p className="text-xs text-ink-400">{project.width}×{project.height}</p>
          </div>
        )}
        <div className="relative" ref={ref}>
          <button onClick={() => setMenu((o) => !o)} className="p-1.5 rounded-lg hover:bg-ink-50 transition opacity-0 group-hover:opacity-100">
            <MoreVertical size={16} className="text-ink-500" />
          </button>
          {menu && (
            <div className="absolute right-0 top-8 z-10 w-40 bg-white rounded-xl shadow-float border border-ink-100 py-1 animate-scaleIn origin-top-right">
              <MenuRow icon={<FolderOpen size={15} />} label="Open" onClick={() => { onOpen(); setMenu(false); }} />
              <MenuRow icon={<Pencil size={15} />} label="Rename" onClick={() => { setRenaming(true); setMenu(false); }} />
              <MenuRow icon={<Copy size={15} />} label="Duplicate" onClick={() => { onDuplicate(); setMenu(false); }} />
              <div className="my-1 border-t border-ink-50" />
              <MenuRow icon={<Trash2 size={15} />} label="Delete" danger onClick={() => { onDelete(); setMenu(false); }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MenuRow({ icon, label, onClick, danger }: { icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition hover:bg-ink-50 ${danger ? 'text-red-600' : 'text-ink-700'}`}
    >
      {icon}
      {label}
    </button>
  );
}
