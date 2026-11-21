import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShop } from '../context/Shop';
import { Link, useRouter } from '../lib/router';
import { NAV, SEASON } from '../data/content';
import { BagIcon, HeartIcon, SearchIcon, Arrow } from './Icons';
import { Wordmark } from './Monogram';
import { Picture } from './Picture';

const MESSAGES = ['Complimentary delivery and returns', `The Art of Being — ${SEASON}`, 'Concept storefront · no orders are taken'];

const MEGA = [
  {
    title: 'Women',
    links: [
      ['Coats', '/boutique?for=women&category=coats'],
      ['Dresses', '/boutique?for=women&category=dresses'],
      ['Tailoring', '/boutique?for=women&category=tailoring'],
      ['Knitwear', '/boutique?for=women&category=knitwear'],
      ['All women', '/boutique?for=women'],
    ],
  },
  {
    title: 'Men',
    links: [
      ['Coats & outerwear', '/boutique?for=men&category=coats'],
      ['Tailoring', '/boutique?for=men&category=tailoring'],
      ['Knitwear', '/boutique?for=men&category=knitwear'],
      ['Footwear', '/boutique?for=men&category=shoes'],
      ['All men', '/boutique?for=men'],
    ],
  },
  {
    title: 'Leather & accessories',
    links: [
      ['Handbags', '/boutique?category=bags'],
      ['Footwear', '/boutique?category=shoes'],
      ['Accessories', '/boutique?category=accessories'],
      ['The whole boutique', '/boutique'],
    ],
  },
] as const;

function Announcement({ collapsed }: { collapsed: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setI((n) => (n + 1) % MESSAGES.length), 5200);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className={`grid bg-bordeaux text-ivory transition-[grid-template-rows] duration-500 ease-couture ${collapsed ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`}>
      <div className="overflow-hidden">
        <div className="relative flex h-8 items-center justify-center" aria-live="off">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={i}
              className="label-sm absolute px-4 text-center text-ivory/90"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              {MESSAGES[i]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const { location } = useRouter();
  const { open, count, wishlist, heroTone, bagPulse, overlay } = useShop();
  const isHome = location.route.name === 'home';
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mega, setMega] = useState(false);
  const megaButton = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef(0);

  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const read = () => {
      const y = window.scrollY;
      setScrolled(y > 28);
      setPastHero(y > window.innerHeight - 96);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 420);
        last = y;
      }
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(read);
      }
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Close the collection panel on navigation and on Escape.
  useEffect(() => setMega(false), [location.path, location.search, location.hash]);
  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMega(false);
        megaButton.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mega]);

  const overHero = isHome && !pastHero;
  const solid = !overHero || mega;
  const light = !solid && heroTone === 'light';
  const hoverOpen = () => {
    window.clearTimeout(closeTimer.current);
    setMega(true);
  };
  const hoverClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMega(false), 180);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-couture focus-within:!translate-y-0 ${hidden && !mega && overlay === null ? '-translate-y-full' : 'translate-y-0'}`}
      onMouseLeave={hoverClose}
    >
      <Announcement collapsed={scrolled} />
      <div
        className={`relative transition-[background-color,color,border-color] duration-500 ${
          solid ? 'border-b border-ink/10 bg-ivory/95 text-ink backdrop-blur-md' : `border-b border-transparent ${light ? 'text-ivory' : 'text-ink'}`
        }`}
      >
        <div className="gutter grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:h-[4.5rem]">
          {/* left: navigation on desktop, menu button on smaller screens */}
          <div className="flex items-center">
            <button
              type="button"
              className="-ml-2 flex h-11 items-center gap-3 px-2 lg:hidden"
              aria-haspopup="dialog"
              aria-expanded={overlay === 'menu'}
              aria-controls="site-menu"
              onClick={() => open('menu')}
            >
              <span className="flex w-6 flex-col gap-[6px]" aria-hidden="true">
                <span className="h-px w-full bg-current" />
                <span className="h-px w-4 bg-current" />
              </span>
              <span className="label hidden sm:inline">Menu</span>
              <span className="sr-only sm:hidden">Menu</span>
            </button>
            <nav className="hidden items-center gap-7 lg:flex xl:gap-9" aria-label="Primary">
              <button
                ref={megaButton}
                type="button"
                className="label draw flex items-center gap-2"
                aria-expanded={mega}
                aria-controls="collection-panel"
                onMouseEnter={hoverOpen}
                onClick={() => setMega((v) => !v)}
              >
                {NAV[0].label}
              </button>
              {NAV.slice(1, 4).map((item) => (
                <Link key={item.to} to={item.to} className="label draw" onMouseEnter={hoverClose}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link to="/" className="justify-self-center py-2" aria-label="Maison Élan, home" onMouseEnter={hoverClose}>
            <Wordmark className="text-[1.05rem] sm:text-[1.3rem] lg:text-[1.45rem]" />
          </Link>

          <div className="flex items-center justify-end gap-1 sm:gap-2 lg:gap-3" onMouseEnter={hoverClose}>
            <nav className="mr-4 hidden items-center gap-7 lg:flex xl:mr-6 xl:gap-9" aria-label="The house">
              {NAV.slice(4).map((item) => (
                <Link key={item.to} to={item.to} className="label draw">
                  {item.label}
                </Link>
              ))}
            </nav>
            <button type="button" className="flex h-11 items-center gap-2 px-2" aria-haspopup="dialog" aria-label="Search" onClick={() => open('search')}>
              <SearchIcon size={19} />
            </button>
            <button type="button" className="relative hidden h-11 items-center gap-2 px-2 sm:flex" aria-haspopup="dialog" onClick={() => open('wishlist')}>
              <HeartIcon size={19} filled={wishlist.length > 0} />
              <span className="sr-only">Wishlist, {wishlist.length} saved</span>
              {wishlist.length > 0 ? <span className="absolute right-0.5 top-2 size-1.5 rounded-full bg-champagne" aria-hidden="true" /> : null}
            </button>
            <button type="button" className="relative -mr-2 flex h-11 items-center gap-2 px-2" aria-haspopup="dialog" onClick={() => open('bag')}>
              <motion.span key={bagPulse} className="relative flex" initial={bagPulse ? { scale: 1.35 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 14 }}>
                <BagIcon size={19} />
              </motion.span>
              <span className="label tabular hidden xl:inline">Bag ({count})</span>
              <span className="sr-only xl:hidden">Bag, {count} {count === 1 ? 'piece' : 'pieces'}</span>
              {count > 0 ? (
                <span className="tabular absolute right-0 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-bordeaux px-1 text-[0.5625rem] font-semibold leading-none text-ivory xl:hidden" aria-hidden="true">
                  {count}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {/* collection panel */}
        <AnimatePresence>
          {mega ? (
            <motion.div
              id="collection-panel"
              className="absolute inset-x-0 top-full hidden overflow-hidden border-b border-ink/10 bg-ivory text-ink lg:block"
              initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
              exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
              transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
              onMouseEnter={hoverOpen}
            >
              <motion.div className="gutter grid grid-cols-12 gap-x-8 py-12" initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, delay: 0.12 }}>
                {MEGA.map((group) => (
                  <div key={group.title} className="col-span-2">
                    <p className="label mb-6 text-smoke">{group.title}</p>
                    <ul className="space-y-3">
                      {group.links.map(([label, to]) => (
                        <li key={to}>
                          <Link to={to} className="serif draw text-[1.35rem] leading-tight">
                            {label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="col-span-5 col-start-8 grid grid-cols-2 gap-6">
                  {(
                    [
                      ['/images/cat-coats', 'Coats', '/boutique?category=coats', 'A model in a burgundy wool wrap coat.'],
                      ['/images/cat-bags', 'Handbags', '/boutique?category=bags', 'Three leather handbags on plaster plinths.'],
                    ] as const
                  ).map(([img, label, to, alt]) => (
                    <Link key={to} to={to} className="group block">
                      <div className="aspect-[4/5] overflow-hidden bg-shell">
                        <Picture src={img} alt={alt} sizes="20vw" className="size-full object-cover transition-transform duration-[1600ms] ease-silk group-hover:scale-105" />
                      </div>
                      <p className="label mt-4 flex items-center justify-between">
                        {label} <Arrow className="transition-transform duration-500 group-hover:translate-x-1.5" />
                      </p>
                    </Link>
                  ))}
                </div>
                <div className="col-span-12 mt-10 flex items-center justify-between border-t border-ink/10 pt-6">
                  <p className="serif-i text-xl text-bordeaux">The Art of Being, {SEASON}</p>
                  <Link to="/#collection" className="label draw">
                    Collection overview
                  </Link>
                </div>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
