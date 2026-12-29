/** 日期一律以 YYYYMMDD 表示 */

const compact = (year: number, month: number, day: number) =>
  `${String(year).padStart(4, "0")}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}`;

/** 執行環境所在時區的日期 */
export const localDay = (now: Date) => compact(now.getFullYear(), now.getMonth() + 1, now.getDate());

/** 當地日期的起訖時間（毫秒），不含結束時間 */
export function localDayRange(day: string) {
  const at = (offset: number) =>
    new Date(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6, 8) + offset).getTime();
  return { from: at(0), to: at(1) };
}

const eastern = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" });

/** 一段時間（一天左右）涵蓋的美東賽程日，ESPN 以此分日 */
export function easternDays(from: number, to: number) {
  const days = [from, (from + to) / 2, to - 1].map((t) => eastern.format(t).replaceAll("-", ""));
  return [...new Set(days)];
}
