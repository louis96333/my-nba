import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "MY-NBA數據查詢", template: "%s｜MY-NBA數據查詢" },
  description: "NBA 即時比分、球員數據與傷病出賽狀況",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <header className="border-b border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="text-lg font-bold">MY-NBA數據查詢</Link>
            <SiteNav />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
        <footer className="mx-auto w-full max-w-6xl px-4 py-6 text-sm text-muted">
          數據來源為 ESPN，可能有數秒至數分鐘延遲。出賽狀況以球隊賽前公告為準。
        </footer>
      </body>
    </html>
  );
}
