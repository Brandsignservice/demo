import { useEffect, useRef, type ReactNode } from 'react';
import { useExperience } from '../context/Experience';
import type { SlotPose } from '../lib/watch/WatchStage';
import { FINISHES } from '../lib/watch/finishes';

export const makePose = (pose: Partial<SlotPose> = {}): SlotPose => ({
  rx: 0.1,
  ry: -0.45,
  rz: 0,
  fitW: 0.6,
  fitH: 0.45,
  parallax: 1,
  float: 1,
  ...pose,
});

interface Props {
  pose: SlotPose;
  className?: string;
  /** scale of the still image used when WebGL is unavailable */
  fallbackScale?: number;
  children?: ReactNode;
}

/**
 * A placeholder in the layout that the 3D watch docks into.
 * When WebGL is unavailable it shows a pre-rendered still instead.
 */
export function WatchSlot({ pose, className = '', fallbackScale = 1, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { stage, webgl, finish } = useExperience();

  useEffect(() => {
    if (!stage || !ref.current) return;
    const handle = stage.registerSlot(ref.current, pose);
    return () => handle.remove();
  }, [stage, pose]);

  return (
    <div ref={ref} className={`pointer-events-none ${className}`} aria-hidden="true">
      {webgl === 'fallback' && (
        <img
          src={FINISHES[finish].image}
          alt=""
          className="absolute left-1/2 top-1/2 z-20 h-[82%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 object-contain"
          style={{ scale: String(fallbackScale) }}
        />
      )}
      {children}
    </div>
  );
}
