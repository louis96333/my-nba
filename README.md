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
| `/api/games?date=YYYYMMDD` | 當日賽程與比分（美國東部日期，省略時為最新賽程） |
| `/api/games/[id]` | 單場比分、球員數據、傷病與出賽狀況 |
| `/api/players` | 本季所有出賽球員的場均數據（快取 30 分鐘） |

比賽進行中每 10 秒更新，分頁在背景時暫停。傷病名單是目前狀態，因此已結束的比賽只顯示當場的未出賽原因。

## 聲明

本專案為非官方的個人作品，與 NBA、ESPN 沒有任何關係，也未獲其授權或認可。
NBA 及各球隊的名稱、標誌與球員照片，權利均屬其各自的權利人所有。
