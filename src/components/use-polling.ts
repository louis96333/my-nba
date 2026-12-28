"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface Result<T> {
  url: string;
  data: T | null;
  error: string | null;
}

/** 定期抓取 url；分頁在背景時暫停，回到前景時立即更新。失敗時保留上一次的資料。 */
export function usePolling<T>(url: string, intervalFor: (data: T | null) => number) {
  const [result, setResult] = useState<Result<T>>({ url, data: null, error: null });
  const intervalRef = useRef(intervalFor);
  const reloadRef = useRef<() => void>(() => {});

  useEffect(() => {
    intervalRef.current = intervalFor;
  }, [intervalFor]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;
    let latest: T | null = null;

    async function load() {
      clearTimeout(timer);
      controller?.abort();
      const current = new AbortController();
      controller = current;
      let error: string | null = null;
      try {
        const res = await fetch(url, { signal: current.signal, cache: "no-store" });
        const body = await res.json().catch(() => null);
        if (!res.ok || !body) throw new Error(body?.error ?? "伺服器沒有回應");
        latest = body as T;
      } catch (e) {
        error = e instanceof TypeError ? "網路連線中斷" : (e as Error).message;
      }
      if (current.signal.aborted) return;
      setResult({ url, data: latest, error });
      if (!document.hidden) timer = setTimeout(load, intervalRef.current(latest));
    }

    function onVisibility() {
      if (document.hidden) clearTimeout(timer);
      else load();
    }

    reloadRef.current = load;
    load();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [url]);

  const reload = useCallback(() => reloadRef.current(), []);
  // 切換網址後，不顯示前一個網址的資料
  const fresh = result.url === url;
  return { data: fresh ? result.data : null, error: fresh ? result.error : null, reload };
}
