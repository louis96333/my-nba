import type { Metadata } from "next";
import { Barlow_Condensed, Geist } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const barlow = Barlow_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: { default: "MY-NBA數據查詢", template: "%s｜MY-NBA數據查詢" },
  description: "NBA 即時比分、球員數據與傷病出賽狀況",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant" className={`${geistSans.variable} ${barlow.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <header className="bg-ink text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-stretch justify-between gap-x-6 px-4">
            <Link href="/" className="flex items-center gap-2 py-3 focus-visible:outline-white">
              <Image src="/nba-logo.png" alt="" width={203} height={460} sizes="16px" loading="eager" className="mr-1 h-9 w-auto" />
              <span className="font-display text-3xl font-bold leading-none">MY-NBA</span>
              <span className="font-medium">數據查詢</span>
            </Link>
            <SiteNav />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <footer className="mx-auto w-full max-w-6xl px-4 py-8 text-sm text-muted">
          數據來源為 ESPN，可能有數秒至數分鐘延遲。出賽狀況以球隊賽前公告為準。
        </footer>
      </body>
    </html>
  );
}
