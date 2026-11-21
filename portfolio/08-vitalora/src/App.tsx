import { Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { Breath } from './components/Breath';
import { Mark } from './components/ui/Logo';
import { Link, RouterProvider, useRouter } from './lib/router';
import { DemoProvider } from './store/demo';
import { ToastProvider } from './store/toast';

const Portal = lazy(() => import('./portal/Portal'));
const Marketing = lazy(() => import('./marketing/Marketing'));

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center bg-ice" role="status" aria-label="Loading">
      <span style={{ animation: 'breathe 2.4s ease-in-out infinite' }}>
        <Mark className="h-12 w-12" />
      </span>
    </div>
  );
}

function Missing() {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-ice px-6 text-center">
      <div className="wash-mint pointer-events-none absolute -left-[10%] top-[10%] -z-10 h-[60%] w-[60%]" aria-hidden />
      <div>
        <p className="eyebrow">Error 404</p>
        <h1 className="display mt-4 text-[clamp(2.5rem,8vw,5rem)] text-deep">Nothing at this address.</h1>
        <p className="mx-auto mt-4 max-w-md text-slate">The page you were looking for is not part of the Vitalora concept.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn btn-deep">
            Back to the website
          </Link>
          <Link to="/portal" className="btn btn-soft">
            Open the patient portal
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
      {route.name === 'home' && <Marketing />}
      {route.name === 'portal' && <Portal page={route.page} />}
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
            <Routes />
            <Breath />
          </ToastProvider>
        </DemoProvider>
      </RouterProvider>
    </MotionConfig>
  );
}
