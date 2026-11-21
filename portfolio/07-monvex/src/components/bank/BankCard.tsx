import { motion } from 'framer-motion';
import { cardInfo, type CardId } from '../../data/cards';
import { Icon } from '../ui/Icon';
import { Mark } from '../ui/Logo';

/** Each card design: surface, ink colour and the geometric motif drawn on it. */
const SKINS: Record<CardId, { surface: string; ink: string; soft: string; mark: [string, string]; art: React.ReactNode }> = {
  flow: {
    surface: 'linear-gradient(128deg, #0c8f62 0%, #1fbd80 42%, #b9e84a 100%)',
    ink: '#04130e',
    soft: 'rgb(4 19 14 / 0.62)',
    mark: ['#04130e', '#c8f04b'],
    art: (
      <svg viewBox="0 0 320 202" className="absolute inset-0 h-full w-full" fill="none" stroke="rgb(255 255 255 / 0.3)" strokeWidth="1" aria-hidden>
        {[40, 72, 104, 136, 168].map((r) => (
          <circle key={r} cx="288" cy="176" r={r} />
        ))}
      </svg>
    ),
  },
  onyx: {
    surface: 'linear-gradient(140deg, #123528 0%, #04130e 52%, #0b2a1e 100%)',
    ink: '#f2f5ee',
    soft: 'rgb(242 245 238 / 0.6)',
    mark: ['#c8f04b', '#04130e'],
    art: (
      <>
        <span className="absolute inset-0 opacity-70" style={{ backgroundImage: 'repeating-linear-gradient(100deg, rgb(255 255 255 / 0.045) 0 1px, transparent 1px 5px)' }} />
        <svg viewBox="0 0 320 202" className="absolute inset-0 h-full w-full" fill="none" stroke="rgb(200 240 75 / 0.38)" strokeWidth="1" aria-hidden>
          <path d="M196 202 320 78M228 202l92-92M260 202l60-60M292 202l28-28" />
        </svg>
      </>
    ),
  },
  atlas: {
    surface: 'linear-gradient(135deg, #f4f7ee 0%, #dfe9d5 100%)',
    ink: '#0b1f17',
    soft: 'rgb(11 31 23 / 0.58)',
    mark: ['#0d3a2a', '#c8f04b'],
    art: (
      <>
        <span className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(to right, rgb(13 58 42 / 0.09) 1px, transparent 1px), linear-gradient(to bottom, rgb(13 58 42 / 0.09) 1px, transparent 1px)', backgroundSize: '9% 14.200%' }} />
        <span className="absolute -bottom-[46%] -right-[18%] aspect-square w-[62%] rounded-full bg-jade/85" />
        <span className="absolute -bottom-[30%] right-[18%] aspect-square w-[34%] rounded-full bg-forest" />
      </>
    ),
  },
};

interface Props {
  id: CardId;
  holder?: string;
  frozen?: boolean;
  /** show the full sample number instead of the masked one */
  reveal?: boolean;
  flipped?: boolean;
  className?: string;
}

/** A banking card drawn entirely in CSS and SVG. Sizes follow the card's own width via container units. */
export function BankCard({ id, holder = 'Alex Morgan', frozen = false, reveal = false, flipped = false, className = '' }: Props) {
  const info = cardInfo(id);
  const skin = SKINS[id];
  const groups = info.number.split(' ');
  const number = reveal ? groups : ['••••', '••••', '••••', groups[3]];

  return (
    <div className={`@container relative aspect-[1.586] w-full [perspective:1200px] ${className}`}>
      <motion.div className="relative h-full w-full [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }}>
        {/* front */}
        <div
          className="absolute inset-0 overflow-hidden rounded-[5.200cqw] shadow-[0_2.500cqw_6cqw_-2cqw_rgb(4_19_14/0.55)] [backface-visibility:hidden]"
          style={{ background: skin.surface, color: skin.ink }}
        >
          {skin.art}
          <div className="relative flex h-full flex-col justify-between p-[6.500cqw]">
            <div className="flex items-start justify-between">
              <span className="flex items-center gap-[2.200cqw]">
                <Mark className="h-[8.500cqw] w-[8.500cqw]" tile={skin.mark[0]} line={skin.mark[1]} />
                <span className="font-[family-name:var(--font-display)] text-[5.400cqw] font-semibold tracking-[-0.03em]">monvex</span>
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[2.900cqw] uppercase tracking-[0.16em]" style={{ color: skin.soft }}>
                {info.kind}
              </span>
            </div>

            <div className="flex items-center gap-[3cqw]">
              {info.kind !== 'Virtual' && (
                <span className="relative block h-[9cqw] w-[11.500cqw] rounded-[1.600cqw]" style={{ background: 'linear-gradient(135deg, #e9dfae, #b9a55c)' }}>
                  <span className="absolute inset-[18%] rounded-[0.800cqw] border border-black/25" />
                  <span className="absolute inset-x-0 top-1/2 h-px bg-black/25" />
                </span>
              )}
              <Icon name="wave" className="h-[7cqw] w-[7cqw]" style={{ color: skin.soft }} />
            </div>

            <div>
              <p className="flex gap-[3cqw] font-[family-name:var(--font-mono)] text-[5.400cqw] font-medium tracking-[0.04em]" aria-label={reveal ? `Sample card number ${info.number}` : `Card ending ${groups[3]}`}>
                {number.map((g, i) => (
                  <span key={i} aria-hidden>
                    {g}
                  </span>
                ))}
              </p>
              <div className="mt-[3.200cqw] flex items-end justify-between">
                <p className="text-[3.500cqw] font-semibold uppercase tracking-[0.08em]">{holder}</p>
                <p className="text-right">
                  <span className="block font-[family-name:var(--font-mono)] text-[2.300cqw] uppercase tracking-[0.14em]" style={{ color: skin.soft }}>
                    Valid thru
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-[3.600cqw]">{reveal ? info.expiry : '••/••'}</span>
                </p>
              </div>
            </div>
          </div>

          {/* frozen: frosted over, with the reason in plain sight */}
          <motion.div
            className="absolute inset-0 grid place-items-center bg-white/55 backdrop-blur-[2px]"
            initial={false}
            animate={{ opacity: frozen ? 1 : 0 }}
            transition={{ duration: 0.35 }}
            style={{ pointerEvents: 'none', backgroundImage: 'linear-gradient(120deg, rgb(255 255 255 / 0.5), rgb(196 236 217 / 0.35) 50%, rgb(255 255 255 / 0.55))' }}
            aria-hidden={!frozen}
          >
            <span className="flex items-center gap-[2cqw] rounded-full bg-night px-[4cqw] py-[2cqw] text-[3.600cqw] font-semibold text-white">
              <Icon name="snow" className="h-[5cqw] w-[5cqw] text-volt" /> Frozen
            </span>
          </motion.div>
        </div>

        {/* back */}
        <div className="absolute inset-0 overflow-hidden rounded-[5.200cqw] [backface-visibility:hidden] [transform:rotateY(180deg)]" style={{ background: skin.surface, color: skin.ink }}>
          <span className="absolute inset-x-0 top-[12%] h-[17%] bg-black/85" />
          <div className="absolute inset-x-[6.500cqw] top-[40%]">
            <div className="flex items-center gap-[3cqw]">
              <span className="h-[10cqw] flex-1 rounded-[1.200cqw] bg-white/85" style={{ backgroundImage: 'repeating-linear-gradient(90deg, rgb(11 31 23 / 0.08) 0 2px, transparent 2px 6px)' }} />
              <span className="rounded-[1.200cqw] bg-white px-[3cqw] py-[1.800cqw] font-[family-name:var(--font-mono)] text-[4cqw] text-ink">
                <span className="mr-[1.500cqw] text-[2.400cqw] uppercase tracking-[0.12em] text-fog">CVC</span>
                {reveal ? info.cvc : '•••'}
              </span>
            </div>
            <p className="mt-[5cqw] text-[2.700cqw] leading-snug" style={{ color: skin.soft }}>
              Sample card for a design concept. It is not a payment instrument and its details belong to no real account.
            </p>
          </div>
          <span className="absolute bottom-[6.500cqw] right-[6.500cqw] font-[family-name:var(--font-mono)] text-[2.600cqw] uppercase tracking-[0.16em]" style={{ color: skin.soft }}>
            Monvex {info.name}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
