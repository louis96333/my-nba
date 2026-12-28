const TEAMS: Record<string, string> = {
  ATL: "老鷹", BOS: "塞爾提克", BKN: "籃網", CHA: "黃蜂", CHI: "公牛",
  CLE: "騎士", DAL: "獨行俠", DEN: "金塊", DET: "活塞", GS: "勇士",
  HOU: "火箭", IND: "溜馬", LAC: "快艇", LAL: "湖人", MEM: "灰熊",
  MIA: "熱火", MIL: "公鹿", MIN: "灰狼", NO: "鵜鶘", NY: "尼克",
  OKC: "雷霆", ORL: "魔術", PHI: "76人", PHX: "太陽", POR: "拓荒者",
  SAC: "國王", SA: "馬刺", TOR: "暴龍", UTAH: "爵士", WSH: "巫師",
};

const REASONS: Record<string, string> = {
  "COACH'S DECISION": "教練決定",
  ILLNESS: "生病",
  REST: "輪休",
  SUSPENSION: "禁賽",
  "LEAGUE SUSPENSION": "聯盟禁賽",
  "PERSONAL REASONS": "個人因素",
  "NOT WITH TEAM": "未隨隊",
};

const PARTS: Record<string, string> = {
  Abdomen: "腹部", "Lower Leg": "小腿", Pectoral: "胸肌",
  Achilles: "阿基里斯腱", Ankle: "腳踝", Arm: "手臂", Back: "背部",
  Biceps: "二頭肌", Calf: "小腿", Concussion: "腦震盪", Elbow: "手肘",
  Eye: "眼睛", Face: "臉部", Finger: "手指", Foot: "足部", Groin: "鼠蹊部",
  Hamstring: "大腿後側", Hand: "手掌", Head: "頭部", Heel: "腳跟",
  Hip: "髖部", Illness: "生病", Knee: "膝蓋", Leg: "腿部", Neck: "頸部",
  Personal: "個人因素", Quad: "股四頭肌", Quadriceps: "股四頭肌",
  Rest: "輪休", Rib: "肋骨", Ribs: "肋骨", Shin: "脛骨", Shoulder: "肩膀",
  Suspension: "禁賽", Thigh: "大腿", Thumb: "拇指", Toe: "腳趾", Wrist: "手腕",
};

const SIDES: Record<string, string> = { Left: "左", Right: "右" };

export const teamName = (abbr: string, fallback: string) => TEAMS[abbr] ?? fallback;

/** 沒有對應翻譯時保留英文原文 */
export const reasonLabel = (reason: string) => REASONS[reason.toUpperCase()] ?? reason;

export function injuryPart(type?: string, side?: string): string | null {
  if (!type) return null;
  const part = PARTS[type];
  return part ? `${SIDES[side ?? ""] ?? ""}${part}` : type;
}
