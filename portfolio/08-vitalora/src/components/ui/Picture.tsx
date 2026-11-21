import type { CSSProperties, ImgHTMLAttributes } from 'react';
import { IMAGES } from '../../data/images.gen';

interface PictureProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height'> {
  /** base path without width or extension, e.g. `/images/hero-1` */
  src: string;
  alt: string;
  /** the `sizes` attribute: how wide the image is displayed */
  sizes?: string;
  /** load eagerly and at high priority (above-the-fold images only) */
  priority?: boolean;
  /** portrait alternative, served when `mobileMedia` matches */
  mobileSrc?: string;
  mobileMedia?: string;
}

const key = (src: string) => src.replace(/^\/images\//, '');

export function imageInfo(src: string) {
  return IMAGES[key(src)];
}

export function srcSet(src: string) {
  const info = imageInfo(src);
  if (!info) return undefined;
  return info.widths.map((w) => `${src}-${w}.webp ${w}w`).join(', ');
}

/** Largest file of an image, for preloading and fallbacks. */
export function largest(src: string) {
  const info = imageInfo(src);
  return info ? `${src}-${info.widths[info.widths.length - 1]}.webp` : `${src}.webp`;
}

/**
 * Responsive image. Width, height, srcset and a tone-matched placeholder colour all come
 * from the generated image index, so layouts never shift while photographs load.
 */
export function Picture({ src, alt, sizes = '100vw', priority = false, mobileSrc, mobileMedia = '(max-width: 767px)', style, className, ...rest }: PictureProps) {
  const info = imageInfo(src);
  const merged: CSSProperties = { backgroundColor: info?.tone, ...style };
  const img = (
    <img
      src={largest(src)}
      srcSet={srcSet(src)}
      sizes={sizes}
      width={info?.w}
      height={info?.h}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
      draggable={false}
      style={merged}
      className={className}
      {...rest}
    />
  );
  if (!mobileSrc) return img;
  return (
    <picture className="contents">
      <source media={mobileMedia} srcSet={srcSet(mobileSrc)} sizes="100vw" />
      {img}
    </picture>
  );
}
