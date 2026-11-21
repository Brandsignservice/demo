import { useShop } from '../context/Shop';
import { CONCEPT_NOTE, NOTICES, SEASON } from '../data/content';
import { Link } from '../lib/router';
import { scrollToTarget } from '../lib/scroll';
import { Arrow } from './Icons';
import { Monogram } from './Monogram';

type Item = { label: string; to?: string; notice?: keyof typeof NOTICES };

const COLUMNS: Array<{ title: string; items: Item[] }> = [
  {
    title: 'Collections',
    items: [
      { label: 'The Art of Being', to: '/#collection' },
      { label: 'Women', to: '/boutique?for=women' },
      { label: 'Men', to: '/boutique?for=men' },
      { label: 'Handbags', to: '/boutique?category=bags' },
      { label: 'Footwear', to: '/boutique?category=shoes' },
      { label: 'Accessories', to: '/boutique?category=accessories' },
    ],
  },
  {
    title: 'The Maison',
    items: [
      { label: 'Our story', to: '/#maison' },
      { label: 'Atelier & craftsmanship', to: '/#atelier' },
      { label: 'The campaign', to: '/#campaign' },
      { label: 'Signature pieces', to: '/#signature' },
    ],
  },
  {
    title: 'Customer care',
    items: [
      { label: 'Delivery & returns', notice: 'delivery' },
      { label: 'Size guide', notice: 'sizes' },
      { label: 'Care & repairs', notice: 'care' },
      { label: 'Private appointments', notice: 'appointments' },
    ],
  },
  {
    title: 'Contact',
    items: [
      { label: '9, rue de Varenne, Paris', notice: 'contact' },
      { label: 'Client services', notice: 'contact' },
      { label: 'Newsletter', to: '/#newsletter' },
    ],
  },
];

const SOCIAL = ['Instagram', 'Pinterest', 'YouTube', 'WeChat'];

export function Footer() {
  const { showNotice } = useShop();
  return (
    <footer className="relative bg-noir text-ivory">
      <div className="gutter pb-10 pt-20 lg:pt-28">
        <div className="grid grid-cols-1 gap-x-8 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Monogram className="h-16 w-auto text-champagne" />
            <p className="serif-i mt-8 max-w-xs text-[1.75rem] leading-[1.15] text-ivory/90">Elegance is an attitude.</p>
            <p className="mt-6 max-w-sm text-[0.85rem] leading-relaxed text-ivory/55">{CONCEPT_NOTE}</p>
          </div>

          <nav className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-4 lg:col-span-8" aria-label="Footer">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="label mb-6 text-champagne">{col.title}</h2>
                <ul className="space-y-3.5">
                  {col.items.map((item) => (
                    <li key={item.label}>
                      {item.to ? (
                        <Link to={item.to} className="draw text-[0.92rem] text-ivory/80 hover:text-ivory">
                          {item.label}
                        </Link>
                      ) : (
                        <button type="button" className="draw text-left text-[0.92rem] text-ivory/80 hover:text-ivory" onClick={() => showNotice(NOTICES[item.notice!])}>
                          {item.label}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-ivory/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex flex-wrap gap-x-7 gap-y-3" aria-label="Social media">
            {SOCIAL.map((name) => (
              <li key={name}>
                <button type="button" className="label draw text-ivory/75 hover:text-ivory" onClick={() => showNotice(NOTICES.social)}>
                  {name}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="label group flex items-center gap-4 self-start text-ivory/75 hover:text-ivory sm:self-auto" onClick={() => scrollToTarget(0)}>
            Back to top <Arrow direction="up" className="transition-transform duration-500 group-hover:-translate-y-1" />
          </button>
        </div>
      </div>

      {/* the wordmark, as wide as the page */}
      <div className="gutter overflow-hidden pt-[2.4vw]" aria-hidden="true">
        <p className="footer-word serif whitespace-nowrap text-center text-[13.4vw] uppercase leading-[0.82] tracking-[-0.01em] text-ivory">Maison Élan</p>
      </div>

      <div className="gutter flex flex-col gap-4 border-t border-ivory/15 py-7 text-[0.75rem] text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Maison Élan · Paris · {SEASON}. A concept storefront.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {(
            [
              ['Legal notice', 'legal'],
              ['Privacy', 'privacy'],
              ['Terms of sale', 'terms'],
            ] as const
          ).map(([label, key]) => (
            <li key={key}>
              <button type="button" className="draw hover:text-ivory" onClick={() => showNotice(NOTICES[key])}>
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
