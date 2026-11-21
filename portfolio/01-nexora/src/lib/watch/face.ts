/**
 * Procedural artwork for the watch: the live dial, the ceramic bezel scale,
 * the engraved case-back and the optical sensor array. Everything is drawn to
 * 2D canvases so the site ships zero texture downloads.
 */

const SANS = '"Geist Variable", "Helvetica Neue", Arial, sans-serif';
const MONO = '"Geist Mono Variable", ui-monospace, Menlo, monospace';
const ORANGE = '#ff5a1f';
const SILVER = '#c9ccd1';

type Ctx = CanvasRenderingContext2D;

function spaced(ctx: Ctx, px: number) {
  // letterSpacing is not in every engine yet — it is purely cosmetic here.
  (ctx as unknown as { letterSpacing: string }).letterSpacing = `${px}px`;
}

function arc(ctx: Ctx, c: number, r: number, from: number, to: number, width: number, style: string | CanvasGradient) {
  ctx.beginPath();
  ctx.arc(c, c, r, from, to);
  ctx.lineWidth = width;
  ctx.strokeStyle = style;
  ctx.lineCap = 'round';
  ctx.stroke();
}

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function drawDial(canvas: HTMLCanvasElement, date: Date) {
  const S = canvas.width;
  const c = S / 2;
  const u = S / 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.clearRect(0, 0, S, S);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, S, S);

  // Clip to the active display area.
  ctx.beginPath();
  ctx.arc(c, c, 498 * u, 0, Math.PI * 2);
  ctx.clip();

  const bg = ctx.createRadialGradient(c, c * 0.92, 0, c, c, 500 * u);
  bg.addColorStop(0, '#101012');
  bg.addColorStop(0.6, '#060607');
  bg.addColorStop(1, '#000');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  // Warm bloom behind the time
  const bloom = ctx.createRadialGradient(c * 1.25, c * 1.5, 0, c * 1.25, c * 1.5, 420 * u);
  bloom.addColorStop(0, 'rgba(255,90,31,0.20)');
  bloom.addColorStop(1, 'rgba(255,90,31,0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, S, S);

  // Minute track
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const major = i % 5 === 0;
    const r0 = (major ? 452 : 466) * u;
    const r1 = 482 * u;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0);
    ctx.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
    ctx.lineWidth = (major ? 3.5 : 1.6) * u;
    ctx.strokeStyle = major ? 'rgba(255,255,255,0.86)' : 'rgba(255,255,255,0.26)';
    ctx.lineCap = 'butt';
    ctx.stroke();
  }

  // Activity rings
  const start = -Math.PI / 2;
  arc(ctx, c, 418 * u, 0, Math.PI * 2, 11 * u, 'rgba(255,255,255,0.06)');
  ctx.shadowColor = 'rgba(255,90,31,0.9)';
  ctx.shadowBlur = 26 * u;
  const grad = ctx.createLinearGradient(c - 418 * u, c, c + 418 * u, c);
  grad.addColorStop(0, '#ffb072');
  grad.addColorStop(0.5, ORANGE);
  grad.addColorStop(1, '#ff3d00');
  arc(ctx, c, 418 * u, start, start + Math.PI * 2 * 0.72, 11 * u, grad);
  ctx.shadowBlur = 0;
  arc(ctx, c, 392 * u, 0, Math.PI * 2, 4 * u, 'rgba(255,255,255,0.05)');
  arc(ctx, c, 392 * u, start, start + Math.PI * 2 * 0.46, 4 * u, SILVER);

  // Date
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ORANGE;
  ctx.font = `500 ${30 * u}px ${MONO}`;
  spaced(ctx, 7 * u);
  const dateLabel = `${DAYS[date.getDay()]} ${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()]}`;
  ctx.fillText(dateLabel, c + 3.5 * u, 350 * u);

  // Time
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  ctx.font = `300 ${252 * u}px ${SANS}`;
  spaced(ctx, -10 * u);
  ctx.fillStyle = '#fff';
  const wH = ctx.measureText(hh).width;
  const wM = ctx.measureText(mm).width;
  const gap = 58 * u;
  const total = wH + gap + wM;
  const x0 = c - total / 2;
  ctx.textAlign = 'left';
  ctx.fillText(hh, x0, 592 * u);
  ctx.fillText(mm, x0 + wH + gap, 592 * u);
  ctx.fillStyle = ORANGE;
  ctx.beginPath();
  ctx.arc(x0 + wH + gap / 2 - 4 * u, 468 * u, 11 * u, 0, Math.PI * 2);
  ctx.arc(x0 + wH + gap / 2 - 4 * u, 556 * u, 11 * u, 0, Math.PI * 2);
  ctx.fill();

  // Complications
  const comps: Array<[string, string]> = [
    ['62', 'BPM'],
    ['86%', 'PWR'],
    ['8.4K', 'STEPS'],
  ];
  ctx.textAlign = 'center';
  comps.forEach(([value, label], i) => {
    const x = c + (i - 1) * 176 * u;
    ctx.fillStyle = '#fff';
    ctx.font = `400 ${46 * u}px ${SANS}`;
    spaced(ctx, -1 * u);
    ctx.fillText(value, x, 712 * u);
    ctx.fillStyle = 'rgba(255,255,255,0.46)';
    ctx.font = `500 ${19 * u}px ${MONO}`;
    spaced(ctx, 5 * u);
    ctx.fillText(label, x + 2.5 * u, 746 * u);
  });
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(c - 88 * u, 672 * u, 1.5 * u, 74 * u);
  ctx.fillRect(c + 88 * u, 672 * u, 1.5 * u, 74 * u);

  // Wordmark
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.font = `500 ${21 * u}px ${SANS}`;
  spaced(ctx, 13 * u);
  ctx.fillText('NEXORA', c + 6.5 * u, 838 * u);

  ctx.restore();
}

/** Ceramic bezel insert: a 60-minute scale wrapped around the lathe UVs. */
export function drawBezelScale(canvas: HTMLCanvasElement) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#08080a';
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 120; i++) {
    // u runs counter-clockwise from 6 o'clock on the model, so mirror the angle.
    const frac = i / 120;
    const uCoord = (((0.5 - frac) % 1) + 1) % 1;
    const x = uCoord * W;
    const five = i % 10 === 0;
    const one = i % 2 === 0;
    if (i === 0) {
      ctx.fillStyle = ORANGE;
      ctx.beginPath();
      ctx.moveTo(x - H * 0.3, H * 0.2);
      ctx.lineTo(x + H * 0.3, H * 0.2);
      ctx.lineTo(x, H * 0.82);
      ctx.closePath();
      ctx.fill();
      continue;
    }
    if (five) {
      // draw three times so the numeral that straddles the UV seam wraps cleanly
      for (const dx of [-W, 0, W]) {
        ctx.save();
        ctx.translate(x + dx, H * 0.5);
        ctx.rotate(Math.PI);
        ctx.fillStyle = '#d4d6da';
        ctx.font = `600 ${H * 0.56}px ${MONO}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        spaced(ctx, 1);
        ctx.fillText(String(i / 2).padStart(2, '0'), 0, H * 0.03);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = one ? 'rgba(212,214,218,0.9)' : 'rgba(212,214,218,0.35)';
      const w = one ? 3 : 2;
      const h = one ? H * 0.44 : H * 0.22;
      ctx.fillRect(x - w / 2, H * 0.14, w, h);
    }
  }
}

/** Engraved ring on the case-back. Drawn light-on-white so it multiplies with the metal colour. */
export function drawCaseBack(canvas: HTMLCanvasElement) {
  const S = canvas.width;
  const c = S / 2;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, S, S);
  const text = 'NEXORA SERIES ONE  ·  GRADE 5 TITANIUM  ·  SAPPHIRE CRYSTAL  ·  10 ATM  ·  N° 0001 / 5000  ·  ';
  const r = S * 0.425;
  ctx.fillStyle = 'rgba(40,40,44,0.78)';
  ctx.font = `600 ${S * 0.034}px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const step = (Math.PI * 2) / text.length;
  for (let i = 0; i < text.length; i++) {
    const a = i * step - Math.PI / 2;
    ctx.save();
    ctx.translate(c + Math.cos(a) * r, c + Math.sin(a) * r);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(text[i], 0, 0);
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(40,40,44,0.5)';
  ctx.lineWidth = S * 0.003;
  for (const rr of [0.375, 0.468]) {
    ctx.beginPath();
    ctx.arc(c, c, S * rr, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Optical heart-rate / SpO2 array that sits under the rear sapphire dome. */
export function drawSensor(canvas: HTMLCanvasElement) {
  const S = canvas.width;
  const c = S / 2;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#020203';
  ctx.fillRect(0, 0, S, S);

  const ring = (r: number, w: number, style: string) => {
    ctx.beginPath();
    ctx.arc(c, c, S * r, 0, Math.PI * 2);
    ctx.lineWidth = S * w;
    ctx.strokeStyle = style;
    ctx.stroke();
  };
  ring(0.44, 0.012, 'rgba(255,255,255,0.10)');
  ring(0.3, 0.004, 'rgba(255,255,255,0.14)');

  // Photodiode windows
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const x = c + Math.cos(a) * S * 0.3;
    const y = c + Math.sin(a) * S * 0.3;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = '#17181c';
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = S * 0.004;
    ctx.beginPath();
    ctx.roundRect(-S * 0.085, -S * 0.04, S * 0.17, S * 0.08, S * 0.04);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // LEDs
  const leds: Array<[number, string]> = [
    [0, '#ff5a1f'],
    [Math.PI / 2, '#38ff9c'],
    [Math.PI, '#ff5a1f'],
    [(Math.PI * 3) / 2, '#38ff9c'],
  ];
  for (const [a, color] of leds) {
    const x = c + Math.cos(a) * S * 0.3;
    const y = c + Math.sin(a) * S * 0.3;
    const g = ctx.createRadialGradient(x, y, 0, x, y, S * 0.09);
    g.addColorStop(0, color);
    g.addColorStop(0.25, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = g;
    ctx.fillRect(x - S * 0.1, y - S * 0.1, S * 0.2, S * 0.2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x, y, S * 0.012, 0, Math.PI * 2);
    ctx.fill();
  }
  // Centre ECG electrode
  const g = ctx.createRadialGradient(c, c, 0, c, c, S * 0.16);
  g.addColorStop(0, '#2a2b30');
  g.addColorStop(1, '#0c0c0e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(c, c, S * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ring(0.15, 0.006, 'rgba(255,255,255,0.3)');
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = `600 ${S * 0.034}px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BIOCORE', c, c);
}
