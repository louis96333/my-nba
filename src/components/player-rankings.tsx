"use client";

import { useMemo, useState } from "react";
import { rankPlayers } from "@/lib/leaders";
import type { PlayerLeaders, StatKey } from "@/lib/types";
import { ErrorNotice, Loading, UpdatedAt } from "./feedback";
import { PlayerPhoto } from "./player-photo";
import { usePolling } from "./use-polling";

const COLUMNS: { key: StatKey; label: string }[] = [
  { key: "points", label: "場均得分" },
  { key: "rebounds", label: "場均籃板" },
  { key: "assists", label: "場均助攻" },
  { key: "steals", label: "場均抄截" },
  { key: "blocks", label: "場均阻攻" },
];

// 失敗時 1 分鐘後重試，成功後每 30 分鐘更新
const interval = (data: PlayerLeaders | null) => (data ? 1_800_000 : 60_000);

export function PlayerRankings() {
  const { data, error, reload } = usePolling<PlayerLeaders>("/api/players", interval);
  const [sort, setSort] = useState<StatKey>("points");
  const [qualifiedOnly, setQualifiedOnly] = useState(false);
  const [query, setQuery] = useState("");

  const ranked = useMemo(() => {
    if (!data) return [];
    const players = qualifiedOnly
      ? data.players.filter((p) => p.qualified.includes(sort))
      : data.players;
    return rankPlayers(players, sort);
  }, [data, sort, qualifiedOnly]);
  const q = query.trim().toLowerCase();
  const rows = ranked.filter(({ player: p }) =>
    [p.name, p.team, p.teamAbbr].some((text) => text.toLowerCase().includes(q)),
  );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">球員排名</h1>
          <p className="mt-1 text-sm text-muted">
            {data && `${data.season} 例行賽，共 ${data.players.length} 位球員。`}
            點選數據欄位可切換排名
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <label className="flex items-center gap-2 py-2">
          <input
            type="checkbox"
            checked={qualifiedOnly}
            onChange={(e) => setQualifiedOnly(e.target.checked)}
            className="size-4 accent-live"
          />
          排除出賽數不足的球員
        </label>
        <label className="text-sm text-muted">
          搜尋球員或球隊
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="例如 Doncic、湖人"
            className="mt-1 block w-64 rounded-md border border-line bg-panel px-3 py-2 text-base text-chalk placeholder:text-muted"
          />
        </label>
        </div>
      </div>

      {error && <ErrorNotice message={error} stale={!!data} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && rows.length === 0 && (
        <p className="py-16 text-center text-muted">
          {q ? "找不到符合的球員，請用英文姓名或球隊名稱搜尋。" : "目前沒有球員數據。"}
        </p>
      )}
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-line bg-panel">
          <table className="w-full text-right tabular-nums">
            <thead className="border-b border-line text-sm text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">名次</th>
                <th scope="col" className="sticky left-0 bg-panel px-3 py-2 text-left font-medium">球員</th>
                <th scope="col" className="whitespace-nowrap px-3 py-2 font-medium">出賽</th>
                {COLUMNS.map(({ key, label }) => (
                  <th key={key} scope="col" aria-sort={sort === key ? "descending" : undefined} className="p-1 font-medium">
                    <button
                      type="button"
                      onClick={() => setSort(key)}
                      className={`whitespace-nowrap rounded-md px-2 py-1.5 hover:bg-raised ${sort === key ? "bg-raised text-chalk" : ""}`}
                    >
                      {label}{sort === key && <span aria-hidden> ↓</span>}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(({ player: p, rank }) => (
                <tr key={p.id}>
                  <td className="px-3 py-2 text-muted">{rank}</td>
                  <th scope="row" className="sticky left-0 bg-panel px-3 py-2 text-left font-normal">
                    <div className="flex items-center gap-3">
                      <PlayerPhoto src={p.headshot} name={p.name} />
                      <span className="min-w-28">
                        <span className="block font-medium">{p.name}</span>
                        <span className="block text-xs text-muted">{[p.team, p.position].filter(Boolean).join(" ")}</span>
                      </span>
                    </div>
                  </th>
                  <td className="px-3 py-2">{p.games}</td>
                  {COLUMNS.map(({ key }) => (
                    <td key={key} className={`px-3 py-2 ${sort === key ? "font-bold" : "text-muted"}`}>
                      {p.averages[key].toFixed(1)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <div className="mt-6"><UpdatedAt iso={data.updatedAt} seconds={interval(data) / 1000} /></div>}
    </>
  );
}
