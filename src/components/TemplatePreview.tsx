import type { TemplateElement } from '@/lib/types';

export function TemplatePreview({
  elements,
  width,
  height,
  className = '',
}: {
  elements: TemplateElement[];
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      width="100%"
      height="100%"
    >
      {elements.map((el, i) => {
        const key = i;
        if (el.type === 'rect') {
          return (
            <rect
              key={key}
              x={el.left ?? 0}
              y={el.top ?? 0}
              width={el.width ?? 0}
              height={el.height ?? 0}
              fill={el.fill || 'transparent'}
              opacity={el.opacity ?? 1}
              stroke={el.stroke}
              strokeWidth={el.strokeWidth}
            />
          );
        }
        if (el.type === 'circle') {
          const r = el.radius ?? 0;
          return (
            <circle
              key={key}
              cx={(el.left ?? 0) + r}
              cy={(el.top ?? 0) + r}
              r={r}
              fill={el.fill || 'transparent'}
              opacity={el.opacity ?? 1}
            />
          );
        }
        if (el.type === 'line') {
          return (
            <line
              key={key}
              x1={el.x1}
              y1={el.y1}
              x2={el.x2}
              y2={el.y2}
              stroke={el.stroke}
              strokeWidth={el.strokeWidth}
            />
          );
        }
        if (el.type === 'text') {
          const anchor = el.textAlign === 'center' ? 'middle' : el.textAlign === 'right' ? 'end' : 'start';
          const x = el.textAlign === 'center' ? (el.left ?? 0) + (el.width ?? 0) / 2 : el.left ?? 0;
          const fontWeight = el.fontWeight || '400';
          const fontFamily = el.fontFamily === 'Space Grotesk' ? 'Space Grotesk, sans-serif' : 'Inter, sans-serif';
          return (
            <text
              key={key}
              x={x}
              y={(el.top ?? 0) + (el.fontSize ?? 24) * 0.85}
              fill={el.fill}
              fontSize={el.fontSize ?? 24}
              fontFamily={fontFamily}
              fontWeight={fontWeight}
              textAnchor={anchor}
              opacity={el.opacity ?? 1}
            >
              {el.text}
            </text>
          );
        }
        return null;
      })}
    </svg>
  );
}
