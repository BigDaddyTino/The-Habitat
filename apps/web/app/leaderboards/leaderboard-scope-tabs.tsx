"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type ScopeTab = {
  href: string;
  label: string;
  isActive: (pathname: string) => boolean;
};

/** Lifetime owns only its own page, because the seasonal board lives beneath it. */
const tabs: readonly ScopeTab[] = [
  {
    href: "/leaderboards",
    label: "Lifetime standings",
    isActive: (pathname) => pathname === "/leaderboards",
  },
  {
    href: "/leaderboards/season",
    label: "Seasonal standings",
    isActive: (pathname) => pathname === "/leaderboards/season" || pathname.startsWith("/leaderboards/season/"),
  },
];

export function LeaderboardScopeTabs() {
  const pathname = usePathname() ?? "";
  return (
    <nav className="leaderboard-tabs" aria-label="Leaderboard scope">
      {tabs.map(({ href, label, isActive }) => {
        const active = isActive(pathname);
        return (
          <Link aria-current={active ? "page" : undefined} className={active ? "active" : undefined} href={href} key={href}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
