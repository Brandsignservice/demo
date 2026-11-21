import { useRef, type ElementType, type ReactNode } from 'react';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

interface LinesProps {
  lines: ReactNode[];
  as?: ElementType;
  className?: string;
  id?: string;
  label?: string;
  delay?: number;
  /** when true the parent timeline animates `.line-inner` itself */
  manual?: boolean;
}

/** Headline that rises line by line from behind a mask — slowly. */
export function Lines({ lines, as: Tag = 'h2', className = '', id, label, delay = 0, manual = false }: LinesProps) {
  const ref = useRef<HTMLElement>(null);
  useGsap(ref, () => {
    if (manual || prefersReducedMotion()) return;
    gsap.from(ref.current!.querySelectorAll('.line-inner'), {
      yPercent: 105,
      duration: 1.7,
      ease: 'expo.out',
      stagger: 0.14,
      delay,
      scrollTrigger: { trigger: ref.current, start: 'top 86%', once: true },
    });
  });
  return (
    <Tag ref={ref} className={className} id={id} aria-label={label}>
      {lines.map((line, i) => (
        <span key={i} className="line-mask" aria-hidden={label ? true : undefined}>
          <span className="line-inner">{line}</span>
        </span>
      ))}
    </Tag>
  );
}

interface FadeProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: ElementType;
}

export function Fade({ children, className = '', delay = 0, y = 26, as: Tag = 'div' }: FadeProps) {
  const ref = useRef<HTMLElement>(null);
  useGsap(ref, () => {
    if (prefersReducedMotion()) return;
    gsap.from(ref.current, { autoAlpha: 0, y, duration: 1.6, ease: 'expo.out', delay, scrollTrigger: { trigger: ref.current, start: 'top 90%', once: true } });
  });
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

interface PlateProps {
  src: string;
  small?: number;
  width: number;
  height: number;
  alt: string;
  sizes?: string;
  className?: string;
  /** strength of the scroll parallax, in percent of the image height */
  drift?: number;
  eager?: boolean;
  children?: ReactNode;
}

/**
 * An architectural plate: the frame unveils from the bottom while the photograph
 * settles from a slight zoom, then drifts gently against the scroll.
 */
export function Plate({ src, small, width, height, alt, sizes = '100vw', className = '', drift = 6, eager = false, children }: PlateProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsap(ref, () => {
    if (prefersReducedMotion()) return;
    const img = ref.current!.querySelector('img');
    const st = { trigger: ref.current, start: 'top 88%', once: true };
    gsap.fromTo(ref.current, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.9, ease: 'expo.inOut', scrollTrigger: st });
    gsap.fromTo(img, { scale: 1.28 }, { scale: 1.1, duration: 2.6, ease: 'expo.out', scrollTrigger: st });
    if (drift) gsap.fromTo(img, { yPercent: -drift }, { yPercent: drift, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  return (
    <div ref={ref} className={`relative overflow-hidden bg-cream ${className}`}>
      <img
        src={`${src}.webp`}
        srcSet={small ? `${src}-${small}.webp ${small}w, ${src}.webp ${width}w` : undefined}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="absolute inset-0 size-full scale-110 object-cover will-change-transform"
      />
      {children}
    </div>
  );
}

/** "02 — Selected projects" section marker with a rule that draws across. */
export function Marker({ index, title, className = '', light = false }: { index: string; title: string; className?: string; light?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGsap(ref, () => {
    if (prefersReducedMotion()) return;
    const st = { trigger: ref.current, start: 'top 92%', once: true };
    gsap.from(ref.current!.querySelector('.marker-rule'), { scaleX: 0, duration: 2, ease: 'expo.out', scrollTrigger: st });
    gsap.from(ref.current!.querySelectorAll('.marker-text'), { autoAlpha: 0, duration: 1.4, stagger: 0.12, delay: 0.2, scrollTrigger: st });
  });
  return (
    <div ref={ref} className={className}>
      <div className={`marker-rule h-px w-full origin-left ${light ? 'bg-ivory/25' : 'bg-charcoal/15'}`} />
      <div className={`mt-5 flex items-baseline justify-between ${light ? 'text-ivory/80' : 'text-ink'}`}>
        <span className="marker-text caption">
          <span className="text-bronze">{index}</span>
          <span className="mx-3 inline-block h-px w-6 translate-y-[-0.3em] bg-current opacity-40" />
          {title}
        </span>
        <span className="marker-text caption hidden opacity-60 sm:block">Atelier — Architecture &amp; Interiors</span>
      </div>
    </div>
  );
}
