import type { CSSProperties } from 'react';
import { Link } from '../lib/router';
import { Arrow } from '../components/Icons';
import { Monogram } from '../components/Monogram';

export function NotFound() {
  return (
    <div className="gutter flex min-h-[100svh] flex-col items-center justify-center bg-bordeaux py-40 text-center text-ivory">
      <Monogram className="h-20 w-auto text-champagne-light" />
      <p className="label mt-10 text-ivory/70">Page not found</p>
      <h1 className="display mt-6 text-[clamp(2.6rem,9vw,7rem)]">
        This room <span className="serif-i text-[0.7em] lowercase text-champagne-light">is</span> empty.
      </h1>
      <p className="body mt-6 max-w-md text-ivory/75">The page you were looking for has left the salon, or was never shown. The collection is still where you left it.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-ivory">
          Return to the Maison
        </Link>
        <Link to="/boutique" className="btn btn-line" style={{ '--btn-fill': 'var(--color-ivory)', '--btn-ink': 'var(--color-bordeaux)' } as CSSProperties}>
          Enter the boutique <Arrow />
        </Link>
      </div>
    </div>
  );
}
