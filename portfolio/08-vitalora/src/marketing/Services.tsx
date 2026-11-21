// Section B: six services, each shown as its own small composition rather than an icon card.
import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Sparkline } from '../components/charts/charts';
import { Icon } from '../components/ui/Icon';
import { EASE, Ring } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { face, tall } from '../data/doctors';
import { series, wellness } from '../data/health';
import { LABS, markerPosition } from '../data/patient';
import { TODAY } from '../lib/clock';
import { addDays, dayOfMonth, time12, weekday, weekdayShort } from '../lib/format';
import { scrollToId, useRouter } from '../lib/router';
import { Reveal, SectionHead } from './parts';

function Tile({ n, title, text, cta, onClick, className = '', tone = 'white', children }: { n: string; title: string; text: string; cta: string; onClick: () => void; className?: string; tone?: 'white' | 'deep' | 'mint' | 'sky' | 'ice'; children: ReactNode }) {
  const tones = { white: 'bg-white shadow-[var(--shadow-soft)]', deep: 'on-deep bg-deep text-white', mint: 'bg-mint-soft', sky: 'bg-sky-soft', ice: 'bg-ice' };
  const dark = tone === 'deep';
  return (
    <Reveal className={className}>
      <article className={`group relative flex h-full flex-col overflow-hidden rounded-[2rem] p-6 md:p-7 ${tones[tone]}`}>
        <p className={`text-sm font-bold ${dark ? 'text-mint' : 'text-teal'}`}>{n}</p>
        <h3 className="title mt-2 text-[1.5rem]">{title}</h3>
        <p className={`mt-2 max-w-md text-[0.9375rem] leading-relaxed ${dark ? 'text-white/75' : 'text-slate'}`}>{text}</p>
        <div className="mt-6 flex-1">{children}</div>
        <button type="button" onClick={onClick} className={`mt-6 inline-flex min-h-10 items-center gap-2 self-start text-sm font-semibold underline-offset-4 hover:underline ${dark ? 'text-mint' : 'text-deep'}`}>
          {cta} <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </article>
    </Reveal>
  );
}

/* 01 · a video visit in progress */
function CallScene() {
  return (
    <div className="relative mx-auto aspect-[16/10] w-full max-w-[34rem] overflow-hidden rounded-3xl bg-teal">
      <Picture src={tall('dr-marlowe')} alt="" sizes="(min-width: 1024px) 540px, 90vw" className="h-full w-full object-cover object-[50%_22%]" />
      <div className="absolute inset-0 bg-gradient-to-t from-deep/70 via-transparent to-transparent" />
      <p className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-deep/70 py-1.5 pl-2.5 pr-3 text-xs font-semibold text-white backdrop-blur">
        <span className="h-2 w-2 rounded-full bg-mint" style={{ animation: 'breathe 2s ease-in-out infinite' }} /> Video visit · 12:04
      </p>
      <div className="absolute right-3 top-3 h-[30%] w-[22%] overflow-hidden rounded-2xl ring-2 ring-white/80">
        <div className="grid h-full w-full place-items-center bg-gradient-to-br from-mint to-sky text-deep">
          <Icon name="user" className="h-6 w-6" />
        </div>
      </div>
      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">Dr. Elena Marlowe</p>
          <div className="mt-1.5 flex h-5 items-end gap-[3px]" aria-hidden>
            {[0.5, 0.9, 0.4, 1, 0.6, 0.8, 0.35, 0.7, 0.5, 0.9, 0.45].map((h, i) => (
              <span key={i} className="w-[3px] origin-bottom rounded-full bg-mint" style={{ height: `${h * 100}%`, animation: `breathe ${0.9 + (i % 4) * 0.22}s ease-in-out ${i * 0.07}s infinite` }} />
            ))}
          </div>
        </div>
        <div className="flex flex-none gap-1.5" aria-hidden>
          {(['mic', 'video', 'message'] as const).map((icon) => (
            <span key={icon} className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur">
              <Icon name={icon} className="h-[1.125rem] w-[1.125rem]" />
            </span>
          ))}
          <span className="grid h-10 w-10 place-items-center rounded-full bg-coral text-white">
            <Icon name="phone" className="h-[1.125rem] w-[1.125rem] rotate-[135deg]" />
          </span>
        </div>
      </div>
    </div>
  );
}

/* 02 · a visit you can move around a sample week */
const TIMES = ['09:00', '10:30', '13:15', '15:45'];
function WeekScene() {
  const days = Array.from({ length: 5 }, (_, i) => addDays(TODAY, i + 1));
  const [day, setDay] = useState(2);
  const [time, setTime] = useState('10:30');
  const [moved, setMoved] = useState(false);
  return (
    <div>
      <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Move the sample visit to another day">
        {days.map((d, i) => {
          const on = i === day;
          return (
            <button type="button" key={d} onClick={() => { setDay(i); setMoved(true); }} aria-pressed={on} aria-label={weekday(d)} className={`rounded-2xl py-2.5 text-center transition-colors duration-300 ${on ? 'bg-deep text-white' : 'bg-ice hover:bg-frost'}`}>
              <span className={`block text-xs font-semibold ${on ? 'text-white/75' : 'text-slate'}`}>{weekdayShort(d)}</span>
              <span className="figure block text-lg leading-tight">{dayOfMonth(d)}</span>
              <span className={`mx-auto mt-1 block h-1.5 w-1.5 rounded-full ${on ? 'bg-mint' : 'bg-transparent'}`} />
            </button>
          );
        })}
      </div>
      <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE, delay: 0.3 }} className="mt-3 flex items-center gap-3 rounded-2xl bg-mint-soft p-3">
        <span className="h-11 w-11 flex-none overflow-hidden rounded-full">
          <Picture src={face('dr-asante')} alt="" sizes="48px" className="h-full w-full object-cover" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">Check-in with Dr. Asante</p>
          <p className="truncate text-xs text-slate" aria-live="polite">
            {weekday(days[day])} · {time12(time)} · In clinic
          </p>
        </div>
        <span className="tag flex-none bg-white text-deep">
          <Icon name="check" className="h-3 w-3" strokeWidth={2.6} /> {moved ? 'Moved' : 'Set'}
        </span>
      </motion.div>
      <p className="mt-5 text-xs font-semibold text-slate">Try it: move the visit to another time</p>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Move the sample visit to another time">
        {TIMES.map((t) => (
          <button type="button" key={t} onClick={() => { setTime(t); setMoved(true); }} aria-pressed={t === time} className="chip">
            {time12(t)}
          </button>
        ))}
      </div>
      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate">
        <Icon name="info" className="mt-0.5 h-3.5 w-3.5 flex-none text-teal" />
        A sample visit for this preview. Nothing is booked or sent.
      </p>
    </div>
  );
}

/* 03 · documents fanned out */
function RecordsScene() {
  const docs = [
    { label: 'Imaging report', icon: 'image' as const, rot: -9, x: -22 },
    { label: 'Immunisation', icon: 'syringe' as const, rot: 5, x: 16 },
    { label: 'Visit summary', icon: 'file' as const, rot: -2, x: -2 },
  ];
  return (
    <div className="relative mx-auto h-44 w-full max-w-[16rem]" aria-hidden>
      {docs.map((d, i) => (
        <motion.div key={d.label} className="absolute inset-x-6 top-2 rounded-2xl bg-white p-3.5 shadow-[var(--shadow-soft)] transition-transform duration-500 ease-[var(--ease-calm)] group-hover:[--spread:1.7]" style={{ transform: `translateX(calc(${d.x}px * var(--spread, 1))) translateY(${i * 14}px) rotate(calc(${d.rot}deg * var(--spread, 1)))` }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.15 * i }}>
          <p className="flex items-center gap-2 text-sm font-semibold">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-sky-soft text-[#134b6b]">
              <Icon name={d.icon} className="h-4 w-4" />
            </span>
            {d.label}
          </p>
          <span className="mt-3 block h-1.5 w-4/5 rounded-full bg-frost" />
          <span className="mt-1.5 block h-1.5 w-3/5 rounded-full bg-frost" />
          <span className="mt-1.5 block h-1.5 w-2/3 rounded-full bg-frost" />
        </motion.div>
      ))}
    </div>
  );
}

/* 04 · a lab report with its ranges */
function LabScene() {
  const markers = LABS.find((l) => l.id === 'lab-2')!.markers.slice(0, 3);
  return (
    <ul className="grid grid-cols-1 gap-3.5">
      {markers.map((m, i) => (
        <li key={m.name}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-semibold">{m.name}</span>
            <span className="nums flex-none text-slate">
              {m.value} <span className="text-xs">{m.unit}</span>
            </span>
          </div>
          <div className="relative mt-2 h-2.5 rounded-full bg-frost">
            <span className="absolute inset-y-0 left-[20%] right-[20%] rounded-full bg-mint/70" />
            <motion.span className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-deep ring-[3px] ring-white" initial={{ left: '20%' }} whileInView={{ left: `calc(${markerPosition(m) * 100}% - 0.5rem)` }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE, delay: 0.2 + i * 0.12 }} />
          </div>
        </li>
      ))}
      <li className="text-xs text-slate">Sample values against sample ranges.</li>
    </ul>
  );
}

/* 05 · a trend with a gentle observation */
function InsightScene() {
  const values = series(21).map(wellness);
  const now = values[values.length - 1];
  return (
    <div>
      <div className="flex items-center gap-4">
        <Ring value={now} size={78} stroke={9} color="var(--color-teal)" track="rgb(255 255 255 / 0.8)" label={`Sample wellness index ${now} of 100`}>
          <span className="figure text-xl">{now}</span>
        </Ring>
        <Sparkline values={values} className="h-16 min-w-0 flex-1" color="#0f6e72" />
      </div>
      <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-white p-3 text-sm leading-snug shadow-[var(--shadow-soft)]">
        <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-mint text-deep">
          <Icon name="spark" className="h-4 w-4" />
        </span>
        <span>
          <span className="font-semibold">Your routine has been steadier this week.</span> <span className="text-slate">Sample insight.</span>
        </span>
      </p>
    </div>
  );
}

/* 06 · one day, laid out as a path */
function DayScene() {
  const items = [
    { time: '8:00 am', label: 'Vitamin D3', icon: 'pill' as const, done: true },
    { time: '12:30 pm', label: '20-minute walk', icon: 'steps' as const, done: true },
    { time: '3:00 pm', label: 'Glass of water', icon: 'drop' as const, done: false },
    { time: '6:15 pm', label: 'Stretch and breathe', icon: 'leaf' as const, done: false },
    { time: '9:30 pm', label: 'Wind down', icon: 'moon' as const, done: false },
  ];
  return (
    <div className="relative">
      <div className="absolute left-[1.35rem] top-0 h-full w-0.5 rounded-full bg-white md:left-0 md:top-[1.35rem] md:h-0.5 md:w-full" aria-hidden>
        <motion.div className="h-[42%] w-full origin-top rounded-full bg-lagoon md:h-full md:w-[30%] md:origin-left" initial={{ scaleY: 0, scaleX: 0 }} whileInView={{ scaleY: 1, scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE, delay: 0.2 }} />
      </div>
      <ol className="relative grid grid-cols-1 gap-4 md:grid-cols-5 md:gap-3">
        {items.map((it, i) => (
          <motion.li key={it.label} className="flex items-center gap-3.5 md:block" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.1 }}>
            <span className={`grid h-11 w-11 flex-none place-items-center rounded-full ring-4 ring-ice ${it.done ? 'bg-deep text-mint' : 'bg-white text-teal'}`}>
              <Icon name={it.done ? 'check' : it.icon} strokeWidth={it.done ? 2.4 : 1.8} />
            </span>
            <span className="md:mt-3 md:block">
              <span className="block text-xs font-semibold text-slate">{it.time}</span>
              <span className="block text-[0.9375rem] font-semibold">{it.label}</span>
            </span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

export function Services() {
  const { navigate } = useRouter();
  return (
    <section id="services" className="relative bg-ice py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="services-title">
      <div className="wrap">
        <SectionHead id="services-title" eyebrow="Healthcare services" lines={['Six services.', 'One continuous experience.']} accent={1}>
          <p>From the first conversation to the everyday routine afterwards, each part of Vitalora is designed to hand over smoothly to the next.</p>
        </SectionHead>

        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid grid-cols-1 gap-4 md:grid-cols-6 md:gap-5 lg:grid-cols-12">
          <Tile className="md:col-span-6 lg:col-span-7" tone="deep" n="01" title="Online doctor consultations" text="See a specialist by video from wherever you are, with the same care and attention as a visit in person." cta="Find a specialist" onClick={() => scrollToId('specialists')}>
            <CallScene />
          </Tile>
          <Tile className="md:col-span-6 lg:col-span-5" n="02" title="Appointment management" text="Book, move or cancel in a few taps, and see every upcoming visit in one tidy week." cta="Book a visit" onClick={() => scrollToId('booking')}>
            <WeekScene />
          </Tile>
          <Tile className="md:col-span-3 lg:col-span-4" tone="sky" n="03" title="Digital health records" text="Visit summaries, immunisations and documents, organised and easy to find." cta="Open records" onClick={() => navigate('/portal/records')}>
            <RecordsScene />
          </Tile>
          <Tile className="md:col-span-3 lg:col-span-4" n="04" title="Medical laboratory reports" text="Results laid out clearly, each one shown against its reference range." cta="See lab reports" onClick={() => navigate('/portal/labs')}>
            <LabScene />
          </Tile>
          <Tile className="md:col-span-6 lg:col-span-4" tone="mint" n="05" title="Preventive health insights" text="Trends that are easy to read, with gentle observations along the way." cta="Explore analytics" onClick={() => scrollToId('analytics')}>
            <InsightScene />
          </Tile>
          <Tile className="md:col-span-6 lg:col-span-12" tone="white" n="06" title="Personal health management" text="Reminders, goals and small daily habits, arranged into a day that feels achievable." cta="Open medication reminders" onClick={() => navigate('/portal/medications')}>
            <div className="rounded-3xl bg-ice p-5 md:p-7">
              <DayScene />
            </div>
          </Tile>
        </div>
      </div>
    </section>
  );
}
