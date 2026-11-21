interface Props {
  /** path without extension, e.g. /images/machine */
  src: string;
  /** widths available besides the full-size file */
  widths?: number[];
  full: number;
  ratio: [number, number];
  alt: string;
  sizes?: string;
  className?: string;
  eager?: boolean;
}

/** Responsive WebP with explicit dimensions (no layout shift). */
export function Picture({ src, widths = [], full, ratio, alt, sizes = '100vw', className = '', eager = false }: Props) {
  const srcSet = [...widths.map((w) => `${src}-${w}.webp ${w}w`), `${src}.webp ${full}w`].join(', ');
  return (
    <img
      src={`${src}.webp`}
      srcSet={srcSet}
      sizes={sizes}
      width={full}
      height={Math.round((full * ratio[1]) / ratio[0])}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
      className={className}
    />
  );
}
