"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { useEffect, useRef, useState } from "react";

const MAX_RETRIES = 3;

/** 由 ESPN 直接提供縮圖：原圖約 200 KB，經 Next.js 下載再壓縮時容易逾時 */
function thumbnail({ src, width }: ImageLoaderProps) {
  const height = Math.round((width * 8) / 11);
  return `https://a.espncdn.com/combiner/i?img=${new URL(src).pathname}&w=${width}&h=${height}`;
}

/** 外框大小與底色由 className 決定，width 是照片的顯示寬度 */
export function PlayerPhoto({ src, name, width = 55, className }: {
  src: string | null;
  name: string;
  width?: number;
  className: string;
}) {
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const initials = name.split(" ").map((word) => word[0]).slice(0, 2).join("");

  function retry() {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAttempt((n) => n + 1), 1000 * 2 ** attempt);
  }

  return (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden ${className}`}>
      {!loaded && <span aria-hidden>{initials}</span>}
      {src && attempt <= MAX_RETRIES && (
        <Image
          key={attempt}
          loader={thumbnail}
          src={src}
          alt=""
          width={width}
          height={Math.round((width * 8) / 11)}
          onLoad={() => setLoaded(true)}
          onError={retry}
          className="absolute inset-0 size-full object-cover object-bottom"
        />
      )}
    </span>
  );
}

export function Avatar({ src, name }: { src: string | null; name: string }) {
  return <PlayerPhoto src={src} name={name} className="size-10 rounded-full bg-raised text-xs text-muted" />;
}
