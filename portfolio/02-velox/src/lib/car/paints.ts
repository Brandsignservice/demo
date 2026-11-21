/** Paint definitions — kept free of three.js so UI code can import them cheaply. */
export type PaintId = 'argento' | 'rosso' | 'nero';

export const PAINTS: Record<PaintId, { name: string; label: string; color: number; roughness: number; metalness: number; css: string }> = {
  argento: { name: 'Argento Liquido', label: 'Liquid silver', color: 0xc3c8ce, roughness: 0.3, metalness: 0.9, css: 'linear-gradient(135deg,#f4f5f6,#9ba1a8 55%,#4a4e53)' },
  rosso: { name: 'Rosso Corsa', label: 'Racing red', color: 0xb00805, roughness: 0.34, metalness: 0.55, css: 'linear-gradient(135deg,#ff3b2f,#b00805 55%,#4a0402)' },
  nero: { name: 'Nero Ossidiana', label: 'Obsidian black', color: 0x0c0c0e, roughness: 0.22, metalness: 0.75, css: 'linear-gradient(135deg,#55585e,#141416 55%,#000)' },
};

export type HotspotId = 'splitter' | 'intake' | 'engine' | 'wing' | 'brakes' | 'lamps';
