export function Loading() {
  return <p role="status" className="py-16 text-center text-muted">載入數據中…</p>;
}

export function ErrorNotice({ message, stale, onRetry }: {
  message: string;
  stale: boolean;
  onRetry: () => void;
}) {
  return (
    <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-out/50 bg-panel px-4 py-3">
      <p>{message}{stale && "，目前顯示的是上次更新的數據"}</p>
      <button type="button" onClick={onRetry} className="rounded-md bg-ink px-3 py-1.5 font-medium text-white hover:bg-muted">
        重新載入
      </button>
    </div>
  );
}

export function UpdatedAt({ iso, seconds }: { iso: string; seconds: number }) {
  const every = seconds < 60 ? `${seconds} 秒` : `${seconds / 60} 分鐘`;
  return (
    <p className="text-sm text-muted tabular-nums">
      {new Date(iso).toLocaleTimeString("zh-TW", { hour12: false })} 更新，每 {every}自動更新
    </p>
  );
}
