// The public website: navigation, hero and sections A to J.
import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Preloader, shouldBoot } from '../components/fx/Preloader';
import { WarpDefs } from '../components/fx/Warp';
import { Community, Stats } from './Community';
import { Footer } from './Footer';
import { Games } from './Games';
import { Hero } from './Hero';
import { Join } from './Join';
import { MatchCenter } from './MatchCenter';
import { Nav } from './Nav';
import { IntroContext } from './parts';
import { Players } from './Players';
import { Teams } from './Teams';
import { Tournaments } from './Tournaments';
import { Universe } from './Universe';

export default function Site() {
  const [booting, setBooting] = useState(shouldBoot);
  return (
    <IntroContext value={!booting}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[210] focus:bg-acid focus:px-5 focus:py-3 focus:font-semibold focus:text-void">
        Skip to content
      </a>
      <WarpDefs />
      <AnimatePresence>{booting && <Preloader key="boot" onDone={() => setBooting(false)} />}</AnimatePresence>
      <Nav />
      <main id="main">
        <Hero />
        <Universe />
        <Games />
        <Tournaments />
        <MatchCenter />
        <Players />
        <Teams />
        <Stats />
        <Community />
        <Join />
      </main>
      <Footer />
    </IntroContext>
  );
}
