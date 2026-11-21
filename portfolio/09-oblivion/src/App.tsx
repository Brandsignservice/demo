import { Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { OverlayProvider } from './components/esports/Overlays';
import { SliceTransition } from './components/fx/Transition';
import { Mark } from './components/ui/Logo';
import { Link, RouterProvider, useRouter } from './lib/router';
import { DemoProvider } from './store/demo';
import { ToastProvider } from './store/toast';

const Site = lazy(() => import('./site/Site'));
const Hub = lazy(() => import('./hub/Hub'));

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center bg-void" role="status" aria-label="Loading">
      <Mark className="h-14 w-14" />
    </div>
  );
}

function Missing() {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-void px-6 text-center">
      <div className="gridlines pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden />
      <div className="glow-rage pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2" aria-hidden />
      <div>
        <p className="label text-rage-hi">Error 404 · out of bounds</p>
        <h1 className="display mt-4 text-[clamp(4rem,16vw,11rem)]">You left the map.</h1>
        <p className="mx-auto mt-4 max-w-md text-mist">There is nothing at this address in the Oblivion concept.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/" className="btn btn-volt">
            Back to the website
          </Link>
          <Link to="/hub" className="btn btn-line">
            Open the player hub
          </Link>
        </div>
      </div>
    </main>
  );
}

function Routes() {
  const { route } = useRouter();
  return (
    <Suspense fallback={<Splash />}>
      {route.name === 'home' && <Site />}
      {route.name === 'hub' && <Hub page={route.page} />}
      {route.name === 'missing' && <Missing />}
    </Suspense>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <DemoProvider>
          <ToastProvider>
            <OverlayProvider>
              <Routes />
            </OverlayProvider>
            <SliceTransition />
          </ToastProvider>
        </DemoProvider>
      </RouterProvider>
    </MotionConfig>
  );
}
