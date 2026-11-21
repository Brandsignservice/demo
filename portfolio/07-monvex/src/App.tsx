import { Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { Shutter } from './components/Shutter';
import { Mark } from './components/ui/Logo';
import { Link, RouterProvider, useRouter } from './lib/router';
import { DemoProvider } from './store/demo';
import { ToastProvider } from './store/toast';

const Dashboard = lazy(() => import('./dashboard/Dashboard'));
const Marketing = lazy(() => import('./marketing/Marketing'));

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center bg-forest" role="status" aria-label="Loading">
      <Mark className="h-12 w-12 animate-pulse" />
    </div>
  );
}

function Missing() {
  return (
    <main className="on-dark grid min-h-dvh place-items-center bg-forest px-6 text-center text-white">
      <div>
        <p className="kicker text-volt">Error 404</p>
        <h1 className="display mt-4 text-[clamp(2.5rem,8vw,5rem)]">Nothing at this address.</h1>
        <p className="mx-auto mt-4 max-w-md text-white/75">The page you were looking for is not part of the Monvex concept.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn btn-volt">
            Back to the website
          </Link>
          <Link to="/dashboard" className="btn btn-ghost-dark">
            Open the dashboard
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
      {route.name === 'dashboard' && <Dashboard page={route.page} />}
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
            <Shutter />
          </ToastProvider>
        </DemoProvider>
      </RouterProvider>
    </MotionConfig>
  );
}
