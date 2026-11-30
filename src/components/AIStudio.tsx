import { useState } from 'react';
import {
  Sparkles, Wand2, Palette, Lightbulb, Type, Image as ImageIcon,
  RefreshCw, Copy, Check, Info,
} from 'lucide-react';
import { Navbar } from './Navbar';
import {
  generateIdea, generatePalette, getAllPalettes, generatePosterConcept, generateText,
} from '@/lib/ai';
import type { View, ColorPalette } from '@/lib/types';

export function AIStudio({ view, onNavigate }: { view: View; onNavigate: (v: View) => void }) {
  const [idea, setIdea] = useState(generateIdea());
  const [palette, setPalette] = useState<ColorPalette>(generatePalette());
  const [poster, setPoster] = useState(generatePosterConcept());
  const [text, setText] = useState(generateText());
  const [copied, setCopied] = useState<string | null>(null);

  function copy(value: string, key: string) {
    navigator.clipboard?.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(null), 1800);
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar view={view} onNavigate={onNavigate} onSearch={() => {}} onCreate={() => onNavigate('home')} />

      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 animate-slideUp">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-nexura-50 text-nexura-700 text-xs font-semibold">
            <Sparkles size={13} /> AI Studio
          </span>
          <h1 className="mt-4 text-4xl sm:text-5xl font-bold text-ink-900 tracking-tight" style={{ fontFamily: 'Space Grotesk' }}>
            Spark your next idea
          </h1>
          <p className="mt-3 text-ink-600">
            Free, local design tools that generate ideas, palettes, poster concepts and copy — no API key required.
          </p>
        </div>

        {/* Tools grid */}
        <div className="grid md:grid-cols-2 gap-5">
          {/* Idea generator */}
          <ToolCard
            icon={<Lightbulb size={20} className="text-amber-500" />}
            title="Design idea generator"
            desc="Get a fresh concept for your next project."
          >
            <div className="rounded-xl bg-ink-50 p-4 min-h-[88px] flex items-center">
              <p className="text-sm text-ink-800 leading-relaxed">{idea}</p>
            </div>
            <div className="flex gap-2 mt-3">
              <ToolBtn icon={<RefreshCw size={15} />} onClick={() => setIdea(generateIdea())}>Generate</ToolBtn>
              <ToolBtn icon={copied === 'idea' ? <Check size={15} /> : <Copy size={15} />} variant="ghost" onClick={() => copy(idea, 'idea')}>
                {copied === 'idea' ? 'Copied' : 'Copy'}
              </ToolBtn>
            </div>
          </ToolCard>

          {/* Palette generator */}
          <ToolCard
            icon={<Palette size={20} className="text-nexura-600" />}
            title="Color palette generator"
            desc="Random harmonious palettes for any project."
          >
            <div className="rounded-xl overflow-hidden h-28 flex shadow-sm">
              {palette.colors.map((c) => (
                <div key={c} className="flex-1 relative group cursor-pointer" style={{ background: c }} onClick={() => copy(c, 'pal-' + c)}>
                  <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[10px] font-mono opacity-0 group-hover:opacity-100 transition bg-black/30 text-white px-1.5 py-0.5 rounded">
                    {c}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-ink-500 mt-2 font-medium">{palette.name}</p>
            <div className="flex gap-2 mt-3">
              <ToolBtn icon={<RefreshCw size={15} />} onClick={() => setPalette(generatePalette())}>Generate</ToolBtn>
              <ToolBtn icon={copied === 'palette' ? <Check size={15} /> : <Copy size={15} />} variant="ghost" onClick={() => copy(palette.colors.join(', '), 'palette')}>
                {copied === 'palette' ? 'Copied' : 'Copy all'}
              </ToolBtn>
            </div>
          </ToolCard>

          {/* Poster concept */}
          <ToolCard
            icon={<Wand2 size={20} className="text-pink-500" />}
            title="Poster concept generator"
            desc="Layout ideas with a recommended palette."
          >
            <div className="rounded-xl bg-ink-50 p-4">
              <p className="text-sm font-bold text-ink-900">{poster.title}</p>
              <p className="text-xs text-ink-600 mt-1 leading-relaxed">{poster.layout}</p>
              <div className="flex gap-1.5 mt-3">
                {poster.palette.map((c) => (
                  <div key={c} className="w-7 h-7 rounded-md border border-ink-100" style={{ background: c }} title={c} />
                ))}
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <ToolBtn icon={<RefreshCw size={15} />} onClick={() => setPoster(generatePosterConcept())}>Generate</ToolBtn>
              <ToolBtn icon={copied === 'poster' ? <Check size={15} /> : <Copy size={15} />} variant="ghost" onClick={() => copy(`${poster.title}: ${poster.layout}`, 'poster')}>
                {copied === 'poster' ? 'Copied' : 'Copy'}
              </ToolBtn>
            </div>
          </ToolCard>

          {/* Text generator */}
          <ToolCard
            icon={<Type size={20} className="text-sky-500" />}
            title="Headline text generator"
            desc="Punchy headlines for posters & thumbnails."
          >
            <div className="rounded-xl bg-ink-50 p-4 min-h-[88px] flex items-center">
              <p className="text-lg font-bold text-ink-900" style={{ fontFamily: 'Space Grotesk' }}>{text}</p>
            </div>
            <div className="flex gap-2 mt-3">
              <ToolBtn icon={<RefreshCw size={15} />} onClick={() => setText(generateText())}>Generate</ToolBtn>
              <ToolBtn icon={copied === 'text' ? <Check size={15} /> : <Copy size={15} />} variant="ghost" onClick={() => copy(text, 'text')}>
                {copied === 'text' ? 'Copied' : 'Copy'}
              </ToolBtn>
            </div>
          </ToolCard>
        </div>

        {/* Saved palettes */}
        <section className="mt-12">
          <h2 className="text-lg font-bold text-ink-900 mb-4" style={{ fontFamily: 'Space Grotesk' }}>Curated palettes</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {getAllPalettes().map((p) => (
              <button
                key={p.name}
                onClick={() => setPalette(p)}
                className="rounded-2xl border border-ink-100 hover:border-nexura-300 hover:shadow-soft transition overflow-hidden text-left"
              >
                <div className="h-16 flex">
                  {p.colors.map((c) => <div key={c} className="flex-1" style={{ background: c }} />)}
                </div>
                <p className="text-xs font-medium text-ink-700 px-3 py-2">{p.name}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Image generation info */}
        <section className="mt-12">
          <div className="rounded-3xl border border-ink-100 bg-gradient-to-br from-ink-50 to-white p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-nexura-50 grid place-items-center shrink-0">
                <ImageIcon size={24} className="text-nexura-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-ink-900" style={{ fontFamily: 'Space Grotesk' }}>
                  Want AI image generation?
                </h3>
                <p className="text-sm text-ink-600 mt-1.5 leading-relaxed">
                  NEXURA STUDIO's core editor is fully free and runs entirely in your browser. To add
                  AI image generation, connect an image API by setting your key in the environment
                  variables (for example <code className="px-1.5 py-0.5 rounded bg-ink-100 text-xs font-mono">VITE_IMAGE_API_KEY</code>)
                  and wiring a fetch call in this panel. We never expose or ship API keys in the public build.
                </p>
                <div className="mt-4 flex items-start gap-2 text-xs text-ink-500 bg-amber-50 border border-amber-100 rounded-xl p-3">
                  <Info size={15} className="text-amber-500 shrink-0 mt-0.5" />
                  <span>Without a key, the generators above run locally with curated content — perfect for quick inspiration.</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function ToolCard({ icon, title, desc, children }: { icon: React.ReactNode; title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5 hover:shadow-card transition">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-ink-50 grid place-items-center">{icon}</div>
        <div>
          <h3 className="text-base font-bold text-ink-900" style={{ fontFamily: 'Space Grotesk' }}>{title}</h3>
          <p className="text-xs text-ink-500">{desc}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function ToolBtn({ children, icon, onClick, variant = 'solid' }: { children: React.ReactNode; icon: React.ReactNode; onClick: () => void; variant?: 'solid' | 'ghost' }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-sm font-medium transition active:scale-95 ${
        variant === 'solid'
          ? 'bg-nexura-600 text-white hover:bg-nexura-700'
          : 'bg-ink-50 text-ink-700 hover:bg-ink-100'
      }`}
    >
      {icon}
      {children}
    </button>
  );
}
