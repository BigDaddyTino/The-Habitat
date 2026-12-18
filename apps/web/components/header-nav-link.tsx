"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** The Great Hall owns only "/"; every other section also owns the pages beneath it. */
function isWithin(pathname: string, section: string): boolean {
  if (section === "/") return pathname === "/";
  return pathname === section || pathname.startsWith(`${section}/`);
}

function joinClasses(className: string | undefined, active: boolean): string | undefined {
  return [className, active ? "is-active" : undefined].filter(Boolean).join(" ") || undefined;
}

type HeaderNavLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  /** Sections that belong to this link but live at another path, such as /worlds under Games. */
  related?: readonly string[];
  "aria-label"?: string;
};

export function HeaderNavLink({ href, children, className, related = [], "aria-label": ariaLabel }: HeaderNavLinkProps) {
  const pathname = usePathname() ?? "";
  const isCurrentSection = isWithin(pathname, href);
  const isActive = isCurrentSection || related.some((section) => isWithin(pathname, section));
  return (
    <Link
      aria-current={isCurrentSection ? "page" : isActive ? "true" : undefined}
      aria-label={ariaLabel}
      className={joinClasses(className, isActive)}
      href={href}
    >
      {children}
    </Link>
  );
}

type HeaderNavSummaryProps = {
  children: ReactNode;
  /** Every section reachable from the menu this summary opens. */
  sections: readonly string[];
  "aria-label"?: string;
};

/** The summary of a header menu, lit while the open page lives inside that menu. */
export function HeaderNavSummary({ children, sections, "aria-label": ariaLabel }: HeaderNavSummaryProps) {
  const pathname = usePathname() ?? "";
  const isActive = sections.some((section) => isWithin(pathname, section));
  return (
    <summary aria-current={isActive ? "true" : undefined} aria-label={ariaLabel} className={joinClasses(undefined, isActive)}>
      {children}
    </summary>
  );
}
