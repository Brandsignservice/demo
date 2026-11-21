import { useEffect, useRef } from 'react';
import { useSite } from '../context/Site';
import { useInView } from '../hooks/useInView';
import { useReveals } from '../hooks/useReveals';
import { NeuralCore } from '../lib/core';
import { prefersReducedMotion } from '../lib/gsap';
import { Arrow } from '../components/Ui';

/** J · Final call to action, over the ribbons of the core. */
export function FinalCTA() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const core = useRef<NeuralCore | null>(null);
  const visible = useInView(root, '0px', 0.05);
  const { openDialog } = useSite();
  useReveals(root);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const instance = new NeuralCore(el, { sphere: false, nodes: 0, dust: window.innerWidth < 720 ? 40 : 80, ribbonLines: window.innerWidth < 720 ? 9 : 15, anchor: [0.5, 0.52], radius: 0.36 });
    core.current = instance;
    const ro = new ResizeObserver(() => instance.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      instance.destroy();
    };
  }, []);
  useEffect(() => {
    const instance = core.current;
    if (!instance) return;
    if (visible && !prefersReducedMotion()) instance.start();
    else {
      instance.stop();
      instance.draw();
    }
  }, [visible]);

  return (
    <section ref={root} id="start" className="relative overflow-hidden py-32 lg:py-52" aria-labelledby="cta-title">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 size-[90vw] max-w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(109,61,245,0.32),transparent)]" />
      </div>
      <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden="true" />
      <div className="wrap relative text-center">
        <p className="eyebrow text-cyan-hi" data-fade>
          J · Begin
        </p>
        <h2 id="cta-title" className="display mx-auto mt-7 max-w-[16ch] text-[clamp(2.3rem,9.6vw,4.4rem)] lg:text-[clamp(3.6rem,6.4vw,6.8rem)]" data-lines>
          <span className="mask">
            <span>Your next chapter</span>
          </span>
          <span className="mask">
            <span>
              starts with <span className="ink-signal">AI.</span>
            </span>
          </span>
        </h2>
        <p className="lede mx-auto mt-7 max-w-md" data-fade>
          See what an intelligence layer would change in your business. Start with one process and one afternoon.
        </p>
        <div className="mt-10 flex justify-center" data-fade data-delay="0.1">
          <button type="button" className="btn btn-primary h-14 px-9 text-[0.8rem]" onClick={() => openDialog({ kind: 'access' })}>
            Start exploring <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}
