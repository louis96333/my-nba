# MY-NBA數據查詢

NBA 即時比分、球員數據與傷病出賽狀況。使用 Next.js（App Router）、TypeScript、Tailwind CSS。

```bash
npm run dev     # 開發，http://localhost:3000
npm run build   # 正式建置
npm test        # 數據轉換邏輯測試
npm run lint
```

## 數據來源

ESPN 的公開 JSON 端點，不需要 API key。這不是有正式文件的 API，格式可能變動；
要更換來源時，只需修改 `src/lib/espn.ts` 與 `src/lib/normalize.ts`。

| 端點 | 內容 |
| --- | --- |
| `/api/games?from=毫秒&to=毫秒` | 開賽時間在此範圍內的賽程與比分（首頁以當地日期的一天查詢，預設為今天） |
| `/api/games/[id]` | 單場比分、球員數據、傷病與出賽狀況 |
| `/api/players` | 本季所有出賽球員的場均數據（快取 30 分鐘） |

比賽進行中每 10 秒更新，分頁在背景時暫停。傷病名單是目前狀態，因此已結束的比賽只顯示當場的未出賽原因。

## 替代照片

ESPN 的 NBA 資料缺少部分球員的照片，替代照片設定在 `src/lib/headshots.ts`：

- John Ukomadu、Rafael Castro：ESPN 的大學球員照片，直接從 ESPN 載入
- Khalifa Diop：[Khalifa Diop 18 Saski Baskonia Euroleague 20250326 (4)](https://commons.wikimedia.org/wiki/File:Khalifa_Diop_18_Saski_Baskonia_Euroleague_20250326_(4).jpg)，作者 [Zafer](https://commons.wikimedia.org/wiki/User:Zafer)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0)，已裁切並縮小

## 聲明

本專案為非官方的個人作品，與 NBA、ESPN 沒有任何關係，也未獲其授權或認可。
NBA 及各球隊的名稱、標誌與球員照片，權利均屬其各自的權利人所有。
