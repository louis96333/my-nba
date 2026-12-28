const FALLBACK = "#3b4654";

function luminance([r, g, b]: number[]) {
  const [R, G, B] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/** 與白字的對比度 */
export const contrastWithWhite = (hex: string) =>
  1.05 / (luminance([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))) + 0.05);

/** 球隊代表色；太淺的顏色會調暗，確保上面的白字清楚可讀 */
export function teamColor(raw?: string): string {
  if (!raw || !/^[0-9a-f]{6}$/i.test(raw)) return FALLBACK;
  let rgb = [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16));
  const hex = () => `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  while (contrastWithWhite(hex()) < 4.5) rgb = rgb.map((v) => Math.floor(v * 0.94));
  return hex();
}
