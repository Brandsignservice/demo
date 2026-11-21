// The festival website: navigation, the opening poster and the sections that follow.
import { Experience, SiteMap } from './Experience';
import { Hero } from './Hero';
import { Footer, Info } from './Info';
import { Lineup } from './Lineup';
import { Nav } from './Nav';
import { Tickets } from './Tickets';
import { Timetable } from './Timetable';

export default function Site() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[210] focus:rounded-full focus:border-2 focus:border-ink focus:bg-sun focus:px-5 focus:py-3 focus:font-semibold">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Lineup />
        <Timetable />
        <Experience />
        <SiteMap />
        <Tickets />
        <Info />
      </main>
      <Footer />
    </>
  );
}
