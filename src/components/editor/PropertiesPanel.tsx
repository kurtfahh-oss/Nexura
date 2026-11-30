import {
  Trash2, Copy, Lock, BringToFront, SendToBack, ChevronsUp, ChevronsDown,
  Bold, AlignLeft, AlignCenter, AlignRight,
} from 'lucide-react';
import type { SelectedInfo } from './types';

export function PropertiesPanel({
  selected,
  fonts,
  swatches,
  onUpdate,
  onDelete,
  onDuplicate,
  onLock,
  onForward,
  onBackward,
  onFront,
  onBottom,
}: {
  selected: SelectedInfo | null;
  fonts: string[];
  swatches: string[];
  onUpdate: (patch: Record<string, unknown>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onLock: () => void;
  onForward: () => void;
  onBackward: () => void;
  onFront: () => void;
  onBottom: () => void;
}) {
  if (!selected) {
    return (
      <aside className="w-64 shrink-0 hidden lg:block bg-white border-l border-ink-100 p-5">
        <div className="text-center pt-10">
          <div className="w-12 h-12 rounded-2xl bg-ink-50 grid place-items-center mx-auto mb-3">
            <span className="text-nexura-500 text-xl">✦</span>
          </div>
          <p className="text-sm font-medium text-ink-600">No object selected</p>
          <p className="text-xs text-ink-400 mt-1">Select an object on the canvas to edit its properties.</p>
        </div>
      </aside>
    );
  }

  const isText = selected.type === 'i-text' || selected.type === 'text' || selected.type === 'textbox';

  return (
    <aside className="w-64 shrink-0 hidden lg:block bg-white border-l border-ink-100 overflow-y-auto scroll-thin">
      <div className="p-4 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-ink-900 capitalize" style={{ fontFamily: 'Space Grotesk' }}>
            {selected.type.replace('-', ' ')}
          </h3>
          <div className="flex items-center gap-0.5">
            <SmallBtn onClick={onDuplicate} title="Duplicate"><Copy size={14} /></SmallBtn>
            <SmallBtn onClick={onLock} title="Lock"><Lock size={14} /></SmallBtn>
            <SmallBtn onClick={onDelete} title="Delete" danger><Trash2 size={14} /></SmallBtn>
          </div>
        </div>

        {/* Position & size */}
        <Section title="Position & size">
          <div className="grid grid-cols-2 gap-2">
            <NumField label="X" value={selected.left} onChange={(v) => onUpdate({ left: v })} />
            <NumField label="Y" value={selected.top} onChange={(v) => onUpdate({ top: v })} />
            <NumField label="W" value={selected.width} onChange={(v) => onUpdate({ width: v, scaleX: 1, scaleY: 1 })} />
            <NumField label="H" value={selected.height} onChange={(v) => onUpdate({ height: v, scaleX: 1, scaleY: 1 })} />
          </div>
        </Section>

        {/* Rotation & opacity */}
        <Section title="Transform">
          <Slider label="Rotation" min={-180} max={180} value={selected.angle} onChange={(v) => onUpdate({ angle: v })} suffix="°" />
          <Slider label="Opacity" min={0} max={1} step={0.01} value={selected.opacity} onChange={(v) => onUpdate({ opacity: v })} suffix="" />
        </Section>

        {/* Color */}
        <Section title="Fill">
          <div className="flex items-center gap-2 mb-2">
            <input
              type="color"
              value={selected.fill || '#000000'}
              onChange={(e) => onUpdate({ fill: e.target.value })}
              className="w-10 h-9 rounded-lg border border-ink-200 cursor-pointer"
            />
            <input
              value={selected.fill || '#000000'}
              onChange={(e) => onUpdate({ fill: e.target.value })}
              className="flex-1 h-9 px-2.5 rounded-lg border border-ink-200 text-xs font-mono outline-none focus:border-nexura-400"
            />
          </div>
          <div className="grid grid-cols-8 gap-1.5">
            {swatches.map((c) => (
              <button
                key={c}
                onClick={() => onUpdate({ fill: c })}
                className="aspect-square rounded-md border border-ink-100 hover:scale-110 transition"
                style={{ background: c }}
                title={c}
              />
            ))}
          </div>
        </Section>

        {/* Text properties */}
        {isText && (
          <Section title="Text">
            <label className="block text-[11px] font-medium text-ink-500 mb-1">Font family</label>
            <select
              value={selected.fontFamily || 'Inter'}
              onChange={(e) => onUpdate({ fontFamily: e.target.value })}
              className="w-full h-9 px-2 rounded-lg border border-ink-200 text-sm outline-none focus:border-nexura-400 mb-3"
            >
              {fonts.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>

            <Slider label="Font size" min={6} max={400} value={selected.fontSize || 24} onChange={(v) => onUpdate({ fontSize: v })} suffix="px" />

            <div className="flex items-center gap-1 mt-3">
              <ToggleBtn active={String(selected.fontWeight) === '700'} onClick={() => onUpdate({ fontWeight: String(selected.fontWeight) === '700' ? '400' : '700' })} title="Bold">
                <Bold size={15} />
              </ToggleBtn>
              <div className="w-px h-5 bg-ink-100 mx-0.5" />
              <ToggleBtn active={selected.textAlign === 'left'} onClick={() => onUpdate({ textAlign: 'left' })} title="Left"><AlignLeft size={15} /></ToggleBtn>
              <ToggleBtn active={selected.textAlign === 'center'} onClick={() => onUpdate({ textAlign: 'center' })} title="Center"><AlignCenter size={15} /></ToggleBtn>
              <ToggleBtn active={selected.textAlign === 'right'} onClick={() => onUpdate({ textAlign: 'right' })} title="Right"><AlignRight size={15} /></ToggleBtn>
            </div>
          </Section>
        )}

        {/* Stroke */}
        <Section title="Stroke">
          <div className="flex items-center gap-2 mb-2">
            <input
              type="color"
              value={selected.stroke || '#000000'}
              onChange={(e) => onUpdate({ stroke: e.target.value })}
              className="w-10 h-9 rounded-lg border border-ink-200 cursor-pointer"
            />
            <input
              type="number"
              min={0}
              value={selected.strokeWidth || 0}
              onChange={(e) => onUpdate({ strokeWidth: +e.target.value })}
              className="w-20 h-9 px-2.5 rounded-lg border border-ink-200 text-xs outline-none focus:border-nexura-400"
              placeholder="Width"
            />
          </div>
        </Section>

        {/* Layering */}
        <Section title="Arrange">
          <div className="grid grid-cols-4 gap-1.5">
            <ArrangeBtn icon={<BringToFront size={16} />} label="Front" onClick={onFront} />
            <ArrangeBtn icon={<ChevronsUp size={16} />} label="Fwd" onClick={onForward} />
            <ArrangeBtn icon={<ChevronsDown size={16} />} label="Back" onClick={onBackward} />
            <ArrangeBtn icon={<SendToBack size={16} />} label="Bottom" onClick={onBottom} />
          </div>
        </Section>
      </div>
    </aside>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-[11px] font-semibold text-ink-400 uppercase tracking-wide mb-2">{title}</h4>
      {children}
    </div>
  );
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="relative">
      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-ink-400">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="w-full h-9 pl-7 pr-2 rounded-lg border border-ink-200 text-xs outline-none focus:border-nexura-400"
      />
    </div>
  );
}

function Slider({ label, min, max, step, value, onChange, suffix }: { label: string; min: number; max: number; step?: number; value: number; onChange: (v: number) => void; suffix: string }) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] font-medium text-ink-500">{label}</span>
        <span className="text-[11px] font-mono text-ink-700">{Math.round(value * 100) / 100}{suffix}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step || 1}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="w-full"
      />
    </div>
  );
}

function SmallBtn({ children, onClick, title, danger }: { children: React.ReactNode; onClick: () => void; title: string; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded-lg transition ${danger ? 'text-red-500 hover:bg-red-50' : 'text-ink-500 hover:bg-ink-50'}`}
    >
      {children}
    </button>
  );
}

function ToggleBtn({ active, onClick, title, children }: { active: boolean; onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-2 rounded-lg transition ${active ? 'bg-nexura-50 text-nexura-700' : 'text-ink-500 hover:bg-ink-50'}`}
    >
      {children}
    </button>
  );
}

function ArrangeBtn({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1 py-2 rounded-lg bg-ink-50 hover:bg-nexura-50 text-ink-600 hover:text-nexura-600 transition"
    >
      {icon}
      <span className="text-[9px] font-medium">{label}</span>
    </button>
  );
}
