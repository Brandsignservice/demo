// Text effects: a glitch that fires when a line comes into view (or on hover), and a decode-style scramble.
import { useEffect, useRef, useState, type ElementType } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

/** A word or line that glitches once when first seen, and again on hover when `hover` is set. */
export function Glitch({ text, as: Tag = 'span', className = '', hover = false, delay = 0 }: { text: string; as?: ElementType; className?: string; hover?: boolean; delay?: number }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const timer = useRef(0);

  const fire = () => {
    const el = ref.current;
    if (!el || reduce) return;
    el.classList.remove('run');
    void el.offsetWidth; // restart the animation
    el.classList.add('run');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => el.classList.remove('run'), 700);
  };
  useEffect(() => {
    if (!inView) return;
    const t = window.setTimeout(fire, delay * 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <Tag ref={ref} className={`glitch ${className}`} data-text={text} onMouseEnter={hover ? fire : undefined}>
      {text}
    </Tag>
  );
}

const GLYPHS = '▓▒░<>/\\[]{}=+*#01';

/** A label that decodes from noise, left to right. Screen readers get the plain text. */
export function Scramble({ text, className = '', play = true, delay = 0 }: { text: string; className?: string; play?: boolean; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (!inView || !play || reduce) {
      setShown(text);
      return;
    }
    let raf = 0;
    const start = performance.now() + delay * 1000;
    const per = Math.min(34, 700 / Math.max(1, text.length));
    const tick = (now: number) => {
      const t = now - start;
      if (t < 0) {
        setShown(text.replace(/\S/g, ' '));
        raf = requestAnimationFrame(tick);
        return;
      }
      const solved = Math.floor(t / per);
      if (solved >= text.length) {
        setShown(text);
        return;
      }
      let out = '';
      for (let i = 0; i < text.length; i++) out += i < solved || text[i] === ' ' ? text[i] : i < solved + 5 ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)] : ' ';
      setShown(out);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, play, reduce, text, delay]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="whitespace-pre">
        {shown}
      </span>
    </span>
  );
}
