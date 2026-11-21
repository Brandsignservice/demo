import { useRef } from 'react';
import { Arrow } from '../components/Icons';
import { Picture } from '../components/Picture';
import { useSite } from '../context/Site';
import { useReveals } from '../hooks/useReveals';
import { gsap } from '../lib/gsap';

export function FinalCTA() {
  const { openModal } = useSite();
  const root = useRef<HTMLElement>(null);

  useReveals(root, [], () => {
    // the sunset opens like an aperture as the section arrives
    gsap.fromTo(
      '[data-cta-frame]',
      { clipPath: 'circle(24% at 50% 52%)' },
      { clipPath: 'circle(82% at 50% 52%)', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 5%', scrub: true } },
    );
    gsap.fromTo('[data-cta-img]', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });

  return (
    <section id="plan" ref={root} className="relative bg-ivory" aria-labelledby="plan-title">
      <div data-cta-frame className="grain relative isolate flex min-h-[min(100svh,56rem)] items-center overflow-hidden text-white">
        <div data-cta-img className="absolute inset-0 -z-10">
          <Picture src="/images/closing" mobileSrc="/images/closing-m" mobileMedia="(max-aspect-ratio: 4/5)" alt="Palm trees in silhouette against an orange and violet sunset sky" sizes="100vw" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-abyss/35 via-transparent to-abyss/45" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_50%_48%,rgb(7_39_55/0.5),transparent_72%)]" />
        </div>
        <div className="wrap py-28 text-center">
          <p data-fade className="label eyebrow text-white/85">
            The world is yours
          </p>
          <h2 id="plan-title" data-lines className="display mx-auto mt-6 max-w-[14ch] text-[clamp(2.7rem,8.6vw,8.5rem)] leading-[0.92]">
            <span className="mask">
              <span>Your next story</span>
            </span>
            <span className="mask">
              <span className="serif-i text-apricot">begins here.</span>
            </span>
          </h2>
          <p data-fade className="mx-auto mt-7 max-w-md text-lg leading-relaxed text-white/85">
            Tell us where your mind keeps wandering. We will take it from there.
          </p>
          <div data-fade className="mt-9">
            <button type="button" onClick={() => openModal({ kind: 'inquiry' })} className="btn btn-sun !min-h-[3.75rem] !px-9 !text-[0.8125rem]">
              Plan your journey <Arrow />
            </button>
          </div>
          <p data-fade className="mt-6 text-xs text-white/70">
            A portfolio concept — no real bookings are processed.
          </p>
        </div>
      </div>
    </section>
  );
}
