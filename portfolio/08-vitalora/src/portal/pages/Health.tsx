// Health activity: today's standing, then the full analytics board.
import { AnalyticsBoard } from '../../components/charts/AnalyticsBoard';
import { Icon } from '../../components/ui/Icon';
import { Ring } from '../../components/ui/kit';
import { number } from '../../lib/format';
import { todayProgress, todayWellness, useDemo } from '../../store/demo';
import { usePortal } from '../context';

export function Health() {
  const { state, dispatch } = useDemo();
  const { hidden } = usePortal();
  const progress = todayProgress(state);
  const index = todayWellness(state);
  const done = Object.values(progress).filter((p) => p.done).length;

  if (hidden) {
    return (
      <div className="card px-6 py-14 text-center" data-testid="health-hidden">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-mint-soft text-deep">
          <Icon name="eyeOff" className="h-6 w-6" />
        </span>
        <p className="title mt-4 text-[1.4rem]">Health values are hidden.</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate">You asked to keep numbers out of sight. The charts on this page are made entirely of them, so they wait here until you are ready.</p>
        <button type="button" onClick={() => dispatch({ type: 'pref', key: 'hideValues', value: false })} className="btn btn-deep mt-5">
          <Icon name="eye" className="h-4 w-4" /> Show health values
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-5">
      <section aria-label="Today so far" className="on-deep leaf relative isolate overflow-clip bg-deep p-5 text-white md:p-7">
        <span className="wash-mint pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 opacity-40" aria-hidden />
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center">
          <div className="flex items-center gap-5">
            <Ring value={index} size={104} stroke={11} color="var(--color-mint)" track="rgb(255 255 255 / 0.14)" label={`Today's wellness index ${index} of 100`}>
              <span>
                <span className="figure block text-[2rem] leading-none" data-testid="today-index">
                  {index}
                </span>
                <span className="text-xs text-white/70">of 100</span>
              </span>
            </Ring>
            <div>
              <h2 className="eyebrow text-mint">Today so far</h2>
              <p className="title mt-1 text-[clamp(1.4rem,2.6vw,1.8rem)]">{done >= 4 ? 'A strong day.' : done >= 2 ? 'Nicely on track.' : 'A gentle start.'}</p>
              <p className="mt-1 max-w-sm text-sm text-white/75">The index rises as you log goals below. It is a demo figure, not a clinical score.</p>
            </div>
          </div>
          <dl className="grid flex-1 grid-cols-3 gap-2 text-center xl:ml-auto xl:max-w-md">
            {[
              { k: 'goals complete', v: `${done}/5` },
              { k: 'steps', v: number(progress.steps.value) },
              { k: 'glasses of water', v: String(progress.water.value) },
            ].map((x) => (
              <div key={x.k} className="rounded-2xl bg-white/10 px-2 py-3.5">
                <dd className="figure text-[1.4rem] leading-none">{x.v}</dd>
                <dt className="mt-1 text-xs text-white/70">{x.k}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <AnalyticsBoard />
    </div>
  );
}
