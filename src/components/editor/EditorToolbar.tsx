import { useState, useRef, useEffect } from 'react';
import {
  ChevronLeft, Undo2, Redo2, Save, Download, ZoomIn, ZoomOut, Share2, ChevronDown,
  FileImage, FileType, FileText,
} from 'lucide-react';
import { Logo } from '../Logo';
import { updateProject } from '@/lib/projects';
import type { Project, View } from '@/lib/types';

export function EditorToolbar({
  project,
  zoom,
  onZoom,
  onUndo,
  onRedo,
  onSave,
  onExport,
  onBack,
  onNavigate,
}: {
  project: Project;
  zoom: number;
  onZoom: (z: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onExport: (fmt: 'png' | 'jpg' | 'pdf') => void;
  onBack: () => void;
  onNavigate: (v: View) => void;
}) {
  const [exportOpen, setExportOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [name, setName] = useState(project.name);
  const exportRef = useRef<HTMLDivElement>(null);
  const shareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setExportOpen(false);
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) setShareOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function commitName() {
    updateProject(project.id, { name });
  }

  function shareLink() {
    const url = window.location.origin + window.location.pathname + '?project=' + project.id;
    navigator.clipboard?.writeText(url).catch(() => {});
    setShareOpen(false);
  }

  return (
    <header className="h-14 shrink-0 bg-white border-b border-ink-100 flex items-center gap-2 px-2 sm:px-3">
      <button onClick={onBack} className="p-2 rounded-lg hover:bg-ink-50 transition" title="Back">
        <ChevronLeft size={20} className="text-ink-600" />
      </button>
      <div className="hidden sm:block">
        <button onClick={() => onNavigate('home')}>
          <Logo size={28} withWordmark={false} />
        </button>
      </div>

      <div className="h-6 w-px bg-ink-100 mx-1 hidden sm:block" />

      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={commitName}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        className="min-w-0 max-w-[200px] sm:max-w-xs text-sm font-medium text-ink-800 px-2 py-1 rounded-lg hover:bg-ink-50 focus:bg-ink-50 focus:outline-none focus:ring-2 focus:ring-nexura-100 truncate"
      />

      <div className="flex items-center gap-0.5 ml-1">
        <IconBtn onClick={onUndo} title="Undo"><Undo2 size={18} /></IconBtn>
        <IconBtn onClick={onRedo} title="Redo"><Redo2 size={18} /></IconBtn>
      </div>

      <div className="flex-1" />

      {/* Zoom */}
      <div className="hidden sm:flex items-center gap-1 px-1.5 h-9 rounded-lg bg-ink-50">
        <button onClick={() => onZoom(zoom - 0.1)} className="p-1 rounded hover:bg-ink-100 transition"><ZoomOut size={15} className="text-ink-600" /></button>
        <span className="text-xs font-medium text-ink-600 w-12 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
        <button onClick={() => onZoom(zoom + 0.1)} className="p-1 rounded hover:bg-ink-100 transition"><ZoomIn size={15} className="text-ink-600" /></button>
      </div>

      <IconBtn onClick={onSave} title="Save" className="text-nexura-600 hover:bg-nexura-50"><Save size={18} /></IconBtn>

      {/* Share */}
      <div className="relative" ref={shareRef}>
        <button
          onClick={() => setShareOpen((o) => !o)}
          className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-medium text-ink-700 hover:bg-ink-50 transition"
        >
          <Share2 size={16} /> Share
        </button>
        {shareOpen && (
          <div className="absolute right-0 top-11 z-20 w-64 bg-white rounded-2xl shadow-float border border-ink-100 p-3 animate-scaleIn origin-top-right">
            <p className="text-xs font-semibold text-ink-500 uppercase mb-2">Share link</p>
            <div className="flex gap-2">
              <input readOnly value={`${location.origin}${location.pathname}?project=${project.id}`} className="flex-1 min-w-0 h-9 px-2.5 rounded-lg bg-ink-50 text-xs text-ink-600 outline-none" />
              <button onClick={shareLink} className="h-9 px-3 rounded-lg bg-nexura-600 text-white text-xs font-semibold">Copy</button>
            </div>
            <p className="text-xs text-ink-400 mt-2">Anyone with the link can open a copy of this design locally.</p>
          </div>
        )}
      </div>

      {/* Export */}
      <div className="relative" ref={exportRef}>
        <button
          onClick={() => setExportOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 h-9 px-3 sm:px-4 rounded-lg bg-nexura-600 hover:bg-nexura-700 text-white text-sm font-semibold shadow-soft transition active:scale-95"
        >
          <Download size={16} /> <span className="hidden sm:inline">Download</span> <ChevronDown size={14} />
        </button>
        {exportOpen && (
          <div className="absolute right-0 top-11 z-20 w-44 bg-white rounded-2xl shadow-float border border-ink-100 py-1.5 animate-scaleIn origin-top-right">
            <ExportRow icon={<FileImage size={16} />} label="PNG image" onClick={() => { onExport('png'); setExportOpen(false); }} />
            <ExportRow icon={<FileType size={16} />} label="JPG image" onClick={() => { onExport('jpg'); setExportOpen(false); }} />
            <ExportRow icon={<FileText size={16} />} label="PDF document" onClick={() => { onExport('pdf'); setExportOpen(false); }} />
          </div>
        )}
      </div>
    </header>
  );
}

function IconBtn({ children, onClick, title, className = '' }: { children: React.ReactNode; onClick: () => void; title: string; className?: string }) {
  return (
    <button onClick={onClick} title={title} className={`p-2 rounded-lg hover:bg-ink-50 text-ink-600 transition ${className}`}>
      {children}
    </button>
  );
}

function ExportRow({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-ink-700 hover:bg-ink-50 transition">
      <span className="text-ink-400">{icon}</span>
      {label}
    </button>
  );
}
