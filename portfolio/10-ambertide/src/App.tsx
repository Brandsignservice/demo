import { Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { Mark } from './components/ui/kit';
import { Link, RouterProvider, WaveTransition, useRouter } from './lib/router';
import { ArtistProvider } from './site/Artist';
import { DemoProvider, ToastProvider } from './store/demo';

const Site = lazy(() => import('./site/Site'));
const Planner = lazy(() => import('./planner/Planner'));

function Missing() {
  return (
    <main className="grid min-h-dvh place-items-center bg-sun px-6 text-center">
      <div>
        <Mark className="mx-auto h-16 w-16" />
        <p className="label mt-6">Error 404 · off the map</p>
        <h1 className="display mt-3 text-[clamp(3.4rem,13vw,9rem)]">Lost at sea.</h1>
        <p className="mx-auto mt-4 max-w-md text-lg">That page is not part of the festival. The tide will take you back.</p>
        <Link to="/" className="btn btn-ink btn-lg mt-8">
          Back to the festival
        </Link>
      </div>
    </main>
  );
}

function Routes() {
  const { route } = useRouter();
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper" />}>
      {route === 'home' && <Site />}
      {route === 'weekend' && <Planner />}
      {route === 'missing' && <Missing />}
    </Suspense>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <DemoProvider>
          <ToastProvider>
            <ArtistProvider>
              <Routes />
            </ArtistProvider>
          </ToastProvider>
        </DemoProvider>
        <WaveTransition />
      </RouterProvider>
    </MotionConfig>
  );
}
