const COLLEGE = "https://a.espncdn.com/i/headshots/mens-college-basketball/players/full";

/** ESPN 的 NBA 資料沒有照片的球員，以球員 id 對應替代照片（來源見 README） */
const FALLBACKS: Record<string, string> = {
  "5106708": `${COLLEGE}/5106708.png`, // John Ukomadu
  "4684443": `${COLLEGE}/4684443.png`, // Rafael Castro
  "4997530": "/players/4997530.jpg", // Khalifa Diop
};

/** 優先使用 ESPN 提供的照片，之後補上正式照片時會自動改用 */
export const headshotUrl = (id: string, href?: string): string | null =>
  href ?? FALLBACKS[id] ?? null;
