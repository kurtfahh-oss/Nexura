import { useEffect, useRef, useState, useCallback } from 'react';
import { fabric } from '@/lib/fabric';
import { buildFabricFromObjects } from '@/lib/fabricBuilder';
import { exportPNG, exportJPG, exportPDF } from '@/lib/exporter';
import { TEMPLATES } from '@/lib/templates';
import { CATEGORIES, getCategory } from '@/lib/categories';
import { loadProjects, getProject, updateProject, createProject } from '@/lib/projects';
import { STICKER_EMOJIS } from '@/lib/ai';
import type { Project, TemplateElement, View } from '@/lib/types';
import { EditorToolbar } from './editor/EditorToolbar';
import { EditorSidebar } from './editor/EditorSidebar';
import { PropertiesPanel } from './editor/PropertiesPanel';
import type { SelectedInfo } from './editor/types';

const FONTS = [
  'Inter', 'Space Grotesk', 'Arial', 'Georgia', 'Times New Roman',
  'Courier New', 'Verdana', 'Trebuchet MS', 'Impact', 'Comic Sans MS',
];

const SWATCHES = [
  '#18181d', '#ffffff', '#7c3aed', '#a87cff', '#fbbf24', '#ec4899',
  '#ef4444', '#f97316', '#10b981', '#0ea5e9', '#06b6d4', '#6366f1',
  '#0f172a', '#52525a', '#8b8b94', '#eeeef0',
];

export function Editor({
  projectId,
  onNavigate,
}: {
  projectId: string | null;
  onNavigate: (v: View, projectId?: string) => void;
}) {
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<fabric.Canvas | null>(null);
  const [project, setProject] = useState<Project | null>(() =>
    projectId ? getProject(projectId) || null : null
  );
  const [selected, setSelected] = useState<SelectedInfo | null>(null);
  const [zoom, setZoom] = useState(1);
  const [sidebarTab, setSidebarTab] = useState<'templates' | 'elements' | 'text' | 'uploads' | 'backgrounds' | 'projects'>('templates');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [toast, setToast] = useState<string | null>(null);
  const historyRef = useRef<{ past: string[]; future: string[] }>({ past: [], future: [] });
  const savingRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }, []);

  // Initialize canvas
  useEffect(() => {
    if (!canvasElRef.current || !project) return;
    const canvas = new fabric.Canvas(canvasElRef.current, {
      width: project.width,
      height: project.height,
      backgroundColor: bgColor,
      preserveObjectStacking: true,
      selection: true,
    });
    canvasRef.current = canvas;

    // Load existing data
    if (project.canvasData) {
      try {
        const data = JSON.parse(project.canvasData);
        if (data.templateId) {
          const tpl = TEMPLATES.find((t) => t.id === data.templateId);
          if (tpl) {
            buildFabricFromObjects(canvas, tpl.build(tpl.width, tpl.height));
          }
        } else if (data.objects && Array.isArray(data.objects) && data.objects.length && typeof data.objects[0] === 'object' && !data.objects[0].type) {
          // template-element shape
          buildFabricFromObjects(canvas, data.objects as TemplateElement[]);
        } else {
          canvas.loadFromJSON(data, () => canvas.renderAll());
        }
      } catch {
        /* ignore */
      }
    }

    function handleSelection() {
      const active = canvas.getActiveObject();
      if (!active) {
        setSelected(null);
        return;
      }
      const info: SelectedInfo = {
        id: (active as fabric.Object).name || '',
        type: active.type || 'object',
        left: Math.round(active.left || 0),
        top: Math.round(active.top || 0),
        width: Math.round((active.width || 0) * (active.scaleX || 1)),
        height: Math.round((active.height || 0) * (active.scaleY || 1)),
        angle: Math.round(active.angle || 0),
        opacity: active.opacity ?? 1,
        fill: typeof (active as fabric.Object).fill === 'string' ? ((active as fabric.Object).fill as string) : '#000000',
        fontSize: (active as fabric.IText).fontSize,
        fontFamily: (active as fabric.IText).fontFamily,
        fontWeight: (active as fabric.IText).fontWeight,
        textAlign: (active as fabric.IText).textAlign,
        stroke: typeof (active as fabric.Object).stroke === 'string' ? ((active as fabric.Object).stroke as string) : '',
        strokeWidth: (active as fabric.Object).strokeWidth,
      };
      setSelected(info);
    }

    function snapshot() {
      const json = JSON.stringify(canvas.toJSON(['name']));
      historyRef.current.past.push(json);
      if (historyRef.current.past.length > 50) historyRef.current.past.shift();
      historyRef.current.future = [];
    }

    canvas.on('selection:created', handleSelection);
    canvas.on('selection:updated', handleSelection);
    canvas.on('selection:cleared', () => setSelected(null));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    canvas.on('object:modified', () => { handleSelection(); snapshot(); autosave(); });
    canvas.on('object:scaling', handleSelection);
    canvas.on('object:moving', handleSelection);
    canvas.on('object:rotating', handleSelection);
    canvas.on('text:changed', () => { snapshot(); autosave(); });

    function autosave() {
      if (savingRef.current) return;
      savingRef.current = true;
      setTimeout(() => {
        savingRef.current = false;
        saveCurrent();
      }, 400);
    }

    return () => {
      canvas.dispose();
      canvasRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id]);

  // Fit canvas into the wrapper on mount + resize
  useEffect(() => {
    function fit() {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap || !project) return;
      const pad = 48;
      const availW = wrap.clientWidth - pad;
      const availH = wrap.clientHeight - pad;
      const z = Math.min(availW / project.width, availH / project.height, 1);
      const finalZoom = Math.max(0.1, z);
      setZoom(finalZoom);
      const zoomMul = window.devicePixelRatio >= 2 ? finalZoom : finalZoom;
      canvas.setZoom(finalZoom);
      canvas.setDimensions({ width: project.width * finalZoom, height: project.height * finalZoom });
      void zoomMul;
    }
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [project?.id, project?.width, project?.height]);

  function setZoomLevel(z: number) {
    const canvas = canvasRef.current;
    if (!canvas || !project) return;
    const clamped = Math.max(0.1, Math.min(4, z));
    canvas.setZoom(clamped);
    canvas.setDimensions({ width: project.width * clamped, height: project.height * clamped });
    setZoom(clamped);
  }

  function saveCurrent() {
    const canvas = canvasRef.current;
    if (!canvas || !project) return;
    const json = JSON.stringify(canvas.toJSON(['name']));
    const thumb = canvas.toDataURL({ format: 'png', multiplier: 0.2 });
    const updated = updateProject(project.id, { canvasData: json, thumbnail: thumb });
    if (updated) setProject(updated);
  }

  // ---------- editing actions ----------
  const snapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const json = JSON.stringify(canvas.toJSON(['name']));
    historyRef.current.past.push(json);
    if (historyRef.current.past.length > 50) historyRef.current.past.shift();
    historyRef.current.future = [];
  }, []);

  function undo() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { past, future } = historyRef.current;
    if (past.length < 2) return;
    const current = past.pop()!;
    future.push(current);
    const prev = past[past.length - 1];
    canvas.loadFromJSON(JSON.parse(prev), () => canvas.renderAll());
  }

  function redo() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { past, future } = historyRef.current;
    if (future.length === 0) return;
    const next = future.pop()!;
    past.push(next);
    canvas.loadFromJSON(JSON.parse(next), () => canvas.renderAll());
  }

  function addRect() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    snapshot();
    const rect = new fabric.Rect({ width: 200, height: 140, fill: '#7c3aed', left: 100, top: 100, rx: 8, ry: 8 });
    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.renderAll();
  }

  function addCircle() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    snapshot();
    const c = new fabric.Circle({ radius: 80, fill: '#fbbf24', left: 120, top: 120 });
    canvas.add(c);
    canvas.setActiveObject(c);
    canvas.renderAll();
  }

  function addTriangle() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    snapshot();
    const t = new fabric.Triangle({ width: 160, height: 160, fill: '#ec4899', left: 120, top: 120 });
    canvas.add(t);
    canvas.setActiveObject(t);
    canvas.renderAll();
  }

  function addLine() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    snapshot();
    const l = new fabric.Line([60, 60, 360, 60], { stroke: '#18181d', strokeWidth: 4 });
    canvas.add(l);
    canvas.setActiveObject(l);
    canvas.renderAll();
  }

  function addHeading() {
    addText('Add a heading', 48, '700', 'Space Grotesk');
  }
  function addSubheading() {
    addText('Add a subheading', 28, '600', 'Inter');
  }
  function addBody() {
    addText('Add some body text', 18, '400', 'Inter');
  }
  function addText(text: string, size: number, weight: string, family: string) {
    const canvas = canvasRef.current;
    if (!canvas || !project) return;
    snapshot();
    const t = new fabric.IText(text, {
      left: project.width / 2 - 150,
      top: project.height / 2 - size / 2,
      fontSize: size,
      fontFamily: family,
      fontWeight: weight,
      fill: '#18181d',
    });
    canvas.add(t);
    canvas.setActiveObject(t);
    canvas.renderAll();
  }

  function addSticker(emoji: string) {
    const canvas = canvasRef.current;
    if (!canvas || !project) return;
    snapshot();
    const t = new fabric.IText(emoji, {
      left: project.width / 2 - 40,
      top: project.height / 2 - 40,
      fontSize: 96,
      fontFamily: 'Inter',
      fill: '#000000',
    });
    canvas.add(t);
    canvas.setActiveObject(t);
    canvas.renderAll();
  }

  function setBackground(color: string) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.backgroundColor = color;
    setBgColor(color);
    canvas.renderAll();
    snapshot();
  }

  async function handleUpload(file: File) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      fabric.Image.fromURL(url, (img) => {
        if (!img) return;
        snapshot();
        const maxW = (canvasRef.current?.width || 800) * 0.6;
        const scale = Math.min(maxW / (img.width || 100), 1);
        img.scale(scale);
        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.renderAll();
      });
    };
    reader.readAsDataURL(file);
  }

  function applyTemplate(templateId: string) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const tpl = TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    if (project && (project.width !== tpl.width || project.height !== tpl.height)) {
      // resize canvas
      const updated = updateProject(project.id, { width: tpl.width, height: tpl.height });
      if (updated) setProject(updated);
    }
    canvas.clear();
    buildFabricFromObjects(canvas, tpl.build(tpl.width, tpl.height));
    snapshot();
    showToast('Template applied');
  }

  // ---------- object operations ----------
  function updateActive(patch: Partial<fabric.Object>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active) return;
    Object.entries(patch).forEach(([k, v]) => {
      (active as unknown as Record<string, unknown>)[k] = v;
    });
    active.setCoords();
    canvas.renderAll();
    setSelected((s) => (s ? { ...s, ...patch } as SelectedInfo : s));
  }

  function deleteSelected() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObjects();
    if (!active.length) return;
    snapshot();
    active.forEach((o) => canvas.remove(o));
    canvas.discardActiveObject();
    canvas.renderAll();
    setSelected(null);
  }

  function duplicateSelected() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active) return;
    snapshot();
    active.clone((cloned: fabric.Object) => {
      cloned.set({ left: (active.left || 0) + 30, top: (active.top || 0) + 30 });
      canvas.add(cloned);
      canvas.setActiveObject(cloned);
      canvas.renderAll();
    });
  }

  function bringForward() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active) return;
    canvas.bringForward(active);
    canvas.renderAll();
  }
  function sendBackward() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active) return;
    canvas.sendBackwards(active);
    canvas.renderAll();
  }
  function bringToFront() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active) return;
    canvas.bringToFront(active);
    canvas.renderAll();
  }
  function sendToBack() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active) return;
    canvas.sendToBack(active);
    canvas.renderAll();
  }

  function toggleLock() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active) return;
    const locked = !active.lockMovementX;
    active.set({
      lockMovementX: locked,
      lockMovementY: locked,
      lockScalingX: locked,
      lockScalingY: locked,
      lockRotation: locked,
      hasControls: !locked,
    });
    canvas.renderAll();
    showToast(locked ? 'Object locked' : 'Object unlocked');
  }

  // ---------- export ----------
  function downloadExport(format: 'png' | 'jpg' | 'pdf') {
    const canvas = canvasRef.current;
    if (!canvas || !project) return;
    // temporarily reset zoom for full-resolution export
    const prevZoom = canvas.getZoom();
    canvas.setZoom(1);
    canvas.setDimensions({ width: project.width, height: project.height });
    const fname = project.name.replace(/[^a-z0-9_-]+/gi, '_') || 'design';
    if (format === 'png') exportPNG(canvas, fname);
    else if (format === 'jpg') exportJPG(canvas, fname);
    else exportPDF(canvas, fname, project.width, project.height);
    setTimeout(() => {
      canvas.setZoom(prevZoom);
      canvas.setDimensions({ width: project.width * prevZoom, height: project.height * prevZoom });
    }, 100);
    showToast('Exporting ' + format.toUpperCase());
  }

  // keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (active && active.type === 'i-text') return;
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      else if ((e.metaKey || e.ctrlKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { if (active) { e.preventDefault(); deleteSelected(); } }
      else if ((e.metaKey || e.ctrlKey) && e.key === 'd') { e.preventDefault(); if (active) duplicateSelected(); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!project) {
    return (
      <div className="min-h-screen grid place-items-center bg-white">
        <div className="text-center">
          <p className="text-ink-600">Project not found.</p>
          <button onClick={() => onNavigate('home')} className="mt-3 text-nexura-600 font-medium">Back to home</button>
        </div>
      </div>
    );
  }

  const projectsList = loadProjects();

  return (
    <div className="h-screen flex flex-col bg-ink-50 overflow-hidden">
      <EditorToolbar
        project={project}
        zoom={zoom}
        onZoom={setZoomLevel}
        onUndo={undo}
        onRedo={redo}
        onSave={() => { saveCurrent(); showToast('Project saved'); }}
        onExport={downloadExport}
        onBack={() => onNavigate('home')}
        onNavigate={onNavigate}
      />

      <div className="flex-1 flex min-h-0">
        <EditorSidebar
          tab={sidebarTab}
          setTab={setSidebarTab}
          onAddRect={addRect}
          onAddCircle={addCircle}
          onAddTriangle={addTriangle}
          onAddLine={addLine}
          onAddHeading={addHeading}
          onAddSubheading={addSubheading}
          onAddBody={addBody}
          onAddSticker={addSticker}
          onUpload={handleUpload}
          onSetBackground={setBackground}
          bgColor={bgColor}
          onApplyTemplate={applyTemplate}
          projects={projectsList}
          currentProjectId={project.id}
          onOpenProject={(id) => onNavigate('editor', id)}
          onNewProject={() => {
            const p = createProject({ name: 'Untitled design', category: 'social', width: 1080, height: 1080 });
            onNavigate('editor', p.id);
          }}
          swatches={SWATCHES}
          stickers={STICKER_EMOJIS}
        />

        {/* Canvas area */}
        <div ref={wrapRef} className="flex-1 relative canvas-wrap overflow-auto grid place-items-center min-h-0">
          <div className="relative shadow-float bg-white" style={{ margin: 'auto' }}>
            <canvas ref={canvasElRef} />
          </div>
        </div>

        <PropertiesPanel
          selected={selected}
          fonts={FONTS}
          swatches={SWATCHES}
          onUpdate={updateActive}
          onDelete={deleteSelected}
          onDuplicate={duplicateSelected}
          onLock={toggleLock}
          onForward={bringForward}
          onBackward={sendBackward}
          onFront={bringToFront}
          onBottom={sendToBack}
        />
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-ink-900 text-white text-sm font-medium shadow-float animate-slideUp">
          {toast}
        </div>
      )}
    </div>
  );
}

// re-export for type usage in panels
export type { SelectedInfo };
export { getCategory, CATEGORIES };
