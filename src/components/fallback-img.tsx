"use client";

import * as React from "react";

type Props = React.ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  /** shown instead when `src` does not exist (yet) */
  fallback?: string;
};

/**
 * An <img> that swaps to `fallback` when `src` fails to load. It also catches the
 * case where the image already failed before React attached its error handler
 * (server-rendered pages), which a plain onError would miss.
 */
export function FallbackImg({ src, fallback, alt = "", ...rest }: Props) {
  const [failed, setFailed] = React.useState(false);
  const ref = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    setFailed(false);
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, [src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={failed && fallback ? fallback : src}
      alt={alt}
      onError={() => fallback && setFailed(true)}
      {...rest}
    />
  );
}
