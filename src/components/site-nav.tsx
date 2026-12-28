"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const LINKS = [
  { href: "/", label: "賽程比分" },
  { href: "/players", label: "球員排名" },
];

function Links({ active }: { active: string | null }) {
  return (
    <nav aria-label="主選單" className="flex gap-6">
      {LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={active === href ? "page" : undefined}
          className="flex items-center border-b-4 border-transparent pt-1 font-medium text-white/75 hover:text-white focus-visible:outline-white aria-[current=page]:border-white aria-[current=page]:text-white max-sm:pb-2"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

function ActiveLinks() {
  const pathname = usePathname();
  return <Links active={pathname.startsWith("/players") ? "/players" : "/"} />;
}

/** 動態路由在預先產生時還不知道網址，因此需要 Suspense */
export function SiteNav() {
  return (
    <Suspense fallback={<Links active={null} />}>
      <ActiveLinks />
    </Suspense>
  );
}
