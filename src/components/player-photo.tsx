"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { useEffect, useRef, useState } from "react";

/** 失敗後持續重試，間隔由 1 秒逐次加倍到最長 30 秒，短暫斷線後照片能自行恢復 */
const MAX_RETRY_DELAY = 30_000;

/** 由 ESPN 直接提供縮圖：原圖約 200 KB，經 Next.js 下載再壓縮時容易逾時 */
function thumbnail({ src, width }: ImageLoaderProps) {
  if (src.startsWith("/")) return `${src}?w=${width}`; // public/ 內的替代照片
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
    timer.current = setTimeout(() => setAttempt((n) => n + 1), Math.min(1000 * 2 ** attempt, MAX_RETRY_DELAY));
  }

  return (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden ${className}`}>
      {!loaded && <span aria-hidden>{initials}</span>}
      {src && (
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
