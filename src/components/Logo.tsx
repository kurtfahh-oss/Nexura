import { Hexagon } from 'lucide-react';

export function Logo({ size = 32, withWordmark = true }: { size?: number; withWordmark?: boolean }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <div
        className="relative grid place-items-center rounded-xl bg-gradient-to-br from-nexura-500 to-nexura-700 text-white shadow-soft"
        style={{ width: size, height: size }}
      >
        <Hexagon size={size * 0.6} strokeWidth={2.4} fill="rgba(255,255,255,0.18)" />
        <span
          className="absolute font-bold text-white"
          style={{ fontSize: size * 0.34, fontFamily: 'Space Grotesk' }}
        >
          N
        </span>
      </div>
      {withWordmark && (
        <span
          className="font-bold tracking-tight text-ink-900"
          style={{ fontFamily: 'Space Grotesk', fontSize: size * 0.5 }}
        >
          NEXURA<span className="text-nexura-600"> STUDIO</span>
        </span>
      )}
    </div>
  );
}
