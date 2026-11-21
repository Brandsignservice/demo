// The public website: navigation, hero and sections A to K.
import { Analytics, PortalShowcase } from './Showcase';
import { FinalCTA, Footer, Professionals, Testimonials, Why } from './Closing';
import { Hero } from './Hero';
import { Nav } from './Nav';
import { CareProvider } from './parts';
import { Platform } from './Platform';
import { Services } from './Services';
import { Booking, Specialists } from './Specialists';

export default function Marketing() {
  return (
    <CareProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-deep focus:px-5 focus:py-3 focus:text-white">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Platform />
        <Services />
        <Specialists />
        <Booking />
        <PortalShowcase />
        <Analytics />
        <Professionals />
        <Why />
        <Testimonials />
        <FinalCTA />
      </main>
      <Footer />
    </CareProvider>
  );
}
