import { useId, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Smooth path through points (Catmull-Rom converted to cubic Béziers). */
function curve(points: Array<[number, number]>) {
  if (points.length < 2) return '';
  let d = `M${points[0][0].toFixed(2)},${points[0][1].toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const k = 0.18;
    const c1 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += ` C${c1[0].toFixed(2)},${c1[1].toFixed(2)} ${c2[0].toFixed(2)},${c2[1].toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return d;
}

interface AreaProps {
  data: number[];
  labels: string[];
  /** formats a value for the tooltip and the axis */
  format?: (v: number) => string;
  color?: string;
  height?: number;
  title: string;
}

/** Area chart that morphs between data sets and shows the value under the pointer. */
export function AreaChart({ data, labels, format = (v) => v.toLocaleString('en-US'), color = '#22d3ee', height = 220, title }: AreaProps) {
  const id = useId();
  const box = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const W = 640;
  const H = height;
  const pad = { l: 8, r: 8, t: 18, b: 26 };
  const { line, area, pts, max } = useMemo(() => {
    const max = Math.max(...data) * 1.12;
    const min = Math.min(...data) * 0.82;
    const pts = data.map((v, i): [number, number] => [pad.l + (i / (data.length - 1)) * (W - pad.l - pad.r), pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b)]);
    const line = curve(pts);
    return { line, area: `${line} L${pts[pts.length - 1][0]},${H - pad.b} L${pts[0][0]},${H - pad.b} Z`, pts, max };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, H]);

  const onMove = (clientX: number) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((clientX - rect.left) / rect.width) * W;
    const i = Math.round(((x - pad.l) / (W - pad.l - pad.r)) * (data.length - 1));
    setHover(Math.min(data.length - 1, Math.max(0, i)));
  };

  return (
    <div className="relative">
      <svg
        ref={box}
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full touch-pan-y"
        role="img"
        aria-label={`${title}. Highest value ${format(Math.max(...data))}, latest ${format(data[data.length - 1])}.`}
        onPointerMove={(e) => onMove(e.clientX)}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.32" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={pad.l} x2={W - pad.r} y1={pad.t + f * (H - pad.t - pad.b)} y2={pad.t + f * (H - pad.t - pad.b)} stroke="rgba(148,158,255,0.1)" strokeDasharray="3 6" />
        ))}
        <motion.path d={area} animate={{ d: area }} initial={false} transition={{ duration: 0.9, ease: EASE }} fill={`url(#${id}-fill)`} />
        <motion.path
          d={line}
          animate={{ d: line, pathLength: 1 }}
          initial={{ pathLength: 0 }}
          transition={{ d: { duration: 0.9, ease: EASE }, pathLength: { duration: 1.6, ease: EASE } }}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${color}88)` }}
        />
        {labels.map((l, i) =>
          i % Math.ceil(labels.length / 6) === 0 || i === labels.length - 1 ? (
            <text key={l + i} x={pts[i][0]} y={H - 6} textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'} className="mono" fontSize="10" fill="#6f77a6">
              {l}
            </text>
          ) : null,
        )}
        {hover !== null ? (
          <g>
            <line x1={pts[hover][0]} x2={pts[hover][0]} y1={pad.t} y2={H - pad.b} stroke="rgba(238,240,255,0.35)" />
            <circle cx={pts[hover][0]} cy={pts[hover][1]} r="5" fill="#070b1f" stroke={color} strokeWidth="2" />
          </g>
        ) : null}
      </svg>
      {hover !== null ? (
        <div
          className="mono pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-md bg-void/95 px-2.5 py-1.5 text-[0.7rem] text-snow ring-1 ring-line"
          style={{ left: `${Math.min(88, Math.max(12, (pts[hover][0] / W) * 100))}%` }}
        >
          <span className="text-dim">{labels[hover]}</span> · {format(data[hover])}
        </div>
      ) : null}
      <span className="sr-only">Scale maximum {format(max)}</span>
    </div>
  );
}

/** Vertical bars that grow from the baseline and re-size when the data changes. */
export function BarChart({ data, labels, format = (v) => String(v), color = '#8b5cf6', title }: { data: number[]; labels: string[]; format?: (v: number) => string; color?: string; title: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640;
  const H = 220;
  const base = H - 26;
  const max = Math.max(...data) * 1.1;
  const slot = (W - 16) / data.length;
  const bw = Math.min(34, slot * 0.56);
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${title}. ${labels.map((l, i) => `${l}: ${format(data[i])}`).join(', ')}.`} onPointerLeave={() => setHover(null)}>
        <line x1="8" x2={W - 8} y1={base} y2={base} stroke="rgba(148,158,255,0.18)" />
        {data.map((v, i) => {
          const h = (v / max) * (base - 14);
          const x = 8 + slot * i + (slot - bw) / 2;
          return (
            <g key={labels[i]} onPointerEnter={() => setHover(i)}>
              <rect x={8 + slot * i} y="0" width={slot} height={base} fill="transparent" />
              <motion.rect
                x={x}
                width={bw}
                rx="4"
                initial={{ y: base, height: 0 }}
                whileInView={{ y: base - h, height: h }}
                animate={{ y: base - h, height: h }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: EASE, delay: i * 0.03 }}
                fill={color}
                opacity={hover === null || hover === i ? 1 : 0.45}
              />
              <text x={x + bw / 2} y={H - 8} textAnchor="middle" className="mono" fontSize="10" fill="#6f77a6">
                {labels[i]}
              </text>
            </g>
          );
        })}
      </svg>
      {hover !== null ? (
        <div className="mono pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-md bg-void/95 px-2.5 py-1.5 text-[0.7rem] text-snow ring-1 ring-line" style={{ left: `${((8 + slot * hover + slot / 2) / W) * 100}%` }}>
          <span className="text-dim">{labels[hover]}</span> · {format(data[hover])}
        </div>
      ) : null}
    </div>
  );
}

/** Ring split into segments. */
export function Donut({ segments, centre, label }: { segments: Array<{ name: string; value: number; color: string }>; centre: string; label: string }) {
  const total = segments.reduce((n, s) => n + s.value, 0);
  const r = 42;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg viewBox="0 0 120 120" className="block size-full -rotate-90" role="img" aria-label={`${label}: ${segments.map((s) => `${s.name} ${Math.round((s.value / total) * 100)}%`).join(', ')}.`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(148,158,255,0.12)" strokeWidth="12" />
      {segments.map((s) => {
        const len = (s.value / total) * c;
        const el = (
          <motion.circle
            key={s.name}
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth="12"
            strokeLinecap="butt"
            initial={false}
            animate={{ strokeDasharray: `${Math.max(0, len - 2)} ${c}`, strokeDashoffset: -offset }}
            transition={{ duration: 0.9, ease: EASE }}
          />
        );
        offset += len;
        return el;
      })}
      <text x="60" y="60" transform="rotate(90 60 60)" textAnchor="middle" dominantBaseline="central" fontSize="17" fontWeight="600" fill="#eef0ff" className="mono">
        {centre}
      </text>
    </svg>
  );
}

/** Tiny trend line. */
export function Spark({ data, color = '#22d3ee', className = '' }: { data: number[]; color?: string; className?: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const pts = data.map((v, i): [number, number] => [2 + (i / (data.length - 1)) * 96, 26 - ((v - min) / (max - min || 1)) * 22]);
  return (
    <svg viewBox="0 0 100 30" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <motion.path d={curve(pts)} animate={{ d: curve(pts) }} initial={false} transition={{ duration: 0.8, ease: EASE }} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
