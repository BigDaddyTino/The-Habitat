"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const HEARTBEAT_INTERVAL_MS = 60_000;

export function PresenceHeartbeat({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const router = useRouter();
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    if (!enabled) return;
    const ping = () => {
      if (document.visibilityState === "visible") {
        void fetch("/api/presence", { method: "POST", keepalive: true, cache: "no-store" })
          .then((response) => { if (response.ok && pathnameRef.current === "/members") router.refresh(); });
      }
    };
    ping();
    const interval = window.setInterval(ping, HEARTBEAT_INTERVAL_MS);
    document.addEventListener("visibilitychange", ping);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", ping);
    };
  }, [enabled, router]);

  return null;
}
