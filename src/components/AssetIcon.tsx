"use client";

import { useEffect, useState } from "react";

interface AssetIconProps {
  src?: string;
  fallbackSrc: string;
  alt: string;
  size?: number;
  className?: string;
}

export function AssetIcon({
  src,
  fallbackSrc,
  alt,
  size = 40,
  className = "",
}: AssetIconProps) {
  const [imgSrc, setImgSrc] = useState<string>(src || fallbackSrc);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
      style={{ width: size, height: size }}
      className={`rounded-xl object-cover shrink-0 border border-white/15 bg-[#0D0A09] ${className}`}
    />
  );
}
