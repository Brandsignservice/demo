import { Hero } from '../sections/Hero';
import { Collection } from '../sections/Collection';
import { Women } from '../sections/Women';
import { Men } from '../sections/Men';
import { Campaign } from '../sections/Campaign';
import { Signature } from '../sections/Signature';
import { Maison } from '../sections/Maison';
import { Craft } from '../sections/Craft';
import { Newsletter } from '../sections/Newsletter';
import { Marquee } from '../components/Marquee';
import { Monogram } from '../components/Monogram';

const Phrase = ({ children, italic = false }: { children: string; italic?: boolean }) => (
  <>
    <span className={`${italic ? 'serif-i' : 'serif uppercase tracking-[0.02em]'} px-[0.5em]`}>{children}</span>
    <Monogram className="h-[0.62em] w-auto shrink-0 text-champagne" />
  </>
);

export function Home() {
  return (
    <>
      <Hero />
      <Marquee label="Elegance is an attitude. L’élégance est une attitude." className="border-b border-ink/10 bg-ivory py-6 text-[clamp(1.6rem,3.6vw,3.2rem)] leading-none text-bordeaux lg:py-8">
        <Phrase>Elegance is an attitude</Phrase>
        <Phrase italic>L’élégance est une attitude</Phrase>
      </Marquee>
      <Collection />
      <Women />
      <Men />
      <Campaign />
      <Signature />
      <Maison />
      <Craft />
      <Newsletter />
    </>
  );
}
