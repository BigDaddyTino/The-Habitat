"use client";

import { useEffect, useState } from "react";
import { CirclePlay, RefreshCw, Square, Upload } from "lucide-react";
import { useFormStatus } from "react-dom";

const controls = [
  { action: "START", label: "Start", icon: CirclePlay, confirm: false },
  { action: "STOP", label: "Stop", icon: Square, confirm: true },
  { action: "RESTART", label: "Restart", icon: RefreshCw, confirm: true },
  { action: "UPDATE", label: "Update", icon: Upload, confirm: true },
] as const;

type ActionKind = (typeof controls)[number]["action"];

export function OperationButtons({ busy }: { busy: boolean }) {
  const { pending } = useFormStatus();
  const [armed, setArmed] = useState<ActionKind | null>(null);

  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(null), 6_000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  return <>
    {controls.map(({ action, label, icon: Icon, confirm }) => {
      const isArmed = confirm && armed === action;
      const title = action === "UPDATE"
        ? "Install updates via SteamCMD; sleeping worlds remain sleeping, running worlds restart"
        : label;

      if (confirm && !isArmed) {
        return <button
          className="operation-button danger"
          key={action}
          type="button"
          disabled={busy || pending}
          title={title}
          onClick={() => setArmed(action)}
        ><Icon aria-hidden="true" size={15} />{pending ? "Wait…" : label}</button>;
      }

      return <button
        className={action === "START" ? "operation-button" : "operation-button danger is-armed"}
        key={action}
        name="action"
        value={action}
        type="submit"
        disabled={busy || pending}
        title={isArmed ? `Click again to confirm ${label.toLowerCase()}` : title}
        onClick={() => { if (isArmed) window.setTimeout(() => setArmed(null), 0); }}
      ><Icon aria-hidden="true" size={15} />{pending ? "Wait…" : isArmed ? `Confirm ${label}?` : label}</button>;
    })}
  </>;
}
