"use client";

import { useMemo, useState } from "react";
import { rankPlayers, type RankedPlayer } from "@/lib/leaders";
import type { PlayerLeaders, StatKey } from "@/lib/types";
import { ErrorNotice, Loading, UpdatedAt } from "./feedback";
import { Avatar, PlayerPhoto } from "./player-photo";
import { usePolling } from "./use-polling";

const COLUMNS: { key: StatKey; short: string; label: string }[] = [
  { key: "points", short: "得分", label: "場均得分" },
  { key: "rebounds", short: "籃板", label: "場均籃板" },
  { key: "assists", short: "助攻", label: "場均助攻" },
  { key: "steals", short: "抄截", label: "場均抄截" },
  { key: "blocks", short: "阻攻", label: "場均阻攻" },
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
  const max = ranked[0]?.player.averages[sort] || 1;
  const sortLabel = COLUMNS.find((c) => c.key === sort)!.label;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="text-4xl font-bold leading-none">球員排名</h1>
          <p className="mt-3 text-muted">
            {data ? `${data.season} 例行賽，共 ${data.players.length} 位球員` : "本季例行賽場均數據"}
          </p>
        </div>
        <div role="group" aria-label="選擇排名項目" className="grid w-full grid-cols-5 overflow-hidden rounded-lg bg-panel sm:w-auto">
          {COLUMNS.map(({ key, short }) => (
            <button
              key={key}
              type="button"
              aria-pressed={sort === key}
              onClick={() => setSort(key)}
              className="py-2.5 font-medium hover:bg-raised focus-visible:-outline-offset-2 aria-pressed:bg-ink aria-pressed:text-white sm:px-6"
            >
              {short}
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorNotice message={error} stale={!!data} onRetry={reload} />}
      {!data && !error && <Loading />}

      {!q && ranked.length >= 5 && <Leaders top={ranked.slice(0, 5)} stat={sort} label={sortLabel} />}

      {data && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <input
            type="search"
            aria-label="搜尋球員或球隊"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋球員或球隊，例如湖人"
            className="w-full rounded-md border border-line bg-panel px-3 py-2 placeholder:text-muted sm:w-72"
          />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={qualifiedOnly}
              onChange={(e) => setQualifiedOnly(e.target.checked)}
              className="size-4 accent-ink"
            />
            排除出賽數不足的球員
          </label>
        </div>
      )}
      {data && rows.length === 0 && (
        <p className="py-16 text-center text-muted">
          {q ? "找不到符合的球員，請用英文姓名或球隊名稱搜尋。" : "目前沒有球員數據。"}
        </p>
      )}
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-lg bg-panel">
          <table className="w-full text-right tabular-nums">
            <thead className="border-b-2 border-ink text-sm">
              <tr>
                <th scope="col" className="px-3 py-3 font-medium">名次</th>
                <th scope="col" className="sticky left-0 z-10 bg-panel px-3 py-3 text-left font-medium">球員</th>
                <th scope="col" className="whitespace-nowrap px-3 py-3 font-medium">出賽</th>
                {COLUMNS.map(({ key, label }) => (
                  <th key={key} scope="col" aria-sort={sort === key ? "descending" : undefined} className="px-1 font-medium">
                    <button
                      type="button"
                      onClick={() => setSort(key)}
                      className={`whitespace-nowrap rounded-md px-2 py-1.5 hover:bg-raised ${sort === key ? "font-bold" : "text-muted"}`}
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
                  <td className="px-3 py-2 font-display text-2xl font-bold">{rank}</td>
                  <th scope="row" className="sticky left-0 z-10 bg-panel px-3 py-2 text-left font-normal">
                    <div className="flex items-center gap-3">
                      <span className="hidden sm:block"><Avatar src={p.headshot} name={p.name} /></span>
                      <span className="min-w-28">
                        <span className="block font-medium">{p.name}</span>
                        <span className="block text-xs text-muted">{[p.team, p.position].filter(Boolean).join(" ")}</span>
                      </span>
                    </div>
                  </th>
                  <td className="px-3 py-2 text-muted">{p.games}</td>
                  {COLUMNS.map(({ key }) => (
                    <td key={key} className={`px-3 py-2 font-display text-xl ${sort === key ? "font-bold" : "font-medium text-muted"}`}>
                      {p.averages[key].toFixed(1)}
                      {sort === key && (
                        <span aria-hidden className="ml-auto mt-0.5 block h-1 w-20">
                          <span
                            className="ml-auto block h-full"
                            style={{ width: `${(p.averages[key] / max) * 100}%`, backgroundColor: p.color }}
                          />
                        </span>
                      )}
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

function Leaders({ top, stat, label }: { top: RankedPlayer[]; stat: StatKey; label: string }) {
  const [{ player: first }, ...rest] = top;
  return (
    <section aria-label={`${label}前五名`} className="mb-10 grid gap-3 lg:grid-cols-2">
      <div className="relative flex min-h-64 items-end overflow-hidden rounded-lg text-white sm:min-h-80" style={{ backgroundColor: first.color }}>
        <PlayerPhoto
          key={first.id}
          src={first.headshot}
          name={first.name}
          width={380}
          className="absolute! bottom-0 right-0 aspect-11/8 w-[62%] sm:w-[72%] text-6xl font-bold"
        />
        <div className="relative p-5 sm:p-7">
          <p className="font-display text-8xl font-bold leading-none tabular-nums sm:text-9xl">{first.averages[stat].toFixed(1)}</p>
          <p className="mt-1 font-medium">{label}第一</p>
          <p className="mt-4 w-min text-2xl font-bold leading-tight sm:text-3xl">{first.name}</p>
          <p className="mt-1 text-sm">{first.team}，出賽 {first.games} 場</p>
        </div>
      </div>
      <ol start={2} className="grid gap-3 sm:grid-cols-2">
        {rest.map(({ player: p, rank }) => (
          <li key={p.id} className="relative flex min-h-36 flex-col justify-between overflow-hidden rounded-lg bg-panel p-4">
            <PlayerPhoto
              src={p.headshot}
              name={p.name}
              width={150}
              className="absolute! bottom-0 right-0 aspect-11/8 w-36 text-2xl text-muted"
            />
            <p className="relative flex items-baseline gap-3 font-display leading-none">
              <span className="text-5xl font-bold tabular-nums">{p.averages[stat].toFixed(1)}</span>
              <span className="font-sans text-sm text-muted">第 {rank} 名</span>
            </p>
            <div className="relative w-1/2">
              <p className="font-bold leading-tight">{p.name}</p>
              <p className="text-sm text-muted">{p.team}，{p.games} 場</p>
            </div>
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-1.5" style={{ backgroundColor: p.color }} />
          </li>
        ))}
      </ol>
    </section>
  );
}
