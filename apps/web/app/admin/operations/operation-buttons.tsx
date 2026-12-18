"use client";

import { useEffect, useState } from "react";
import { CirclePlay, RefreshCw, Square, Upload, X } from "lucide-react";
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
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setArmed(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [armed]);

  const armedControl = armed ? controls.find((control) => control.action === armed) ?? null : null;

  return <>
    {controls.map(({ action, label, icon: Icon, confirm }) => {
      const isArmed = confirm && armed === action;
      const title = action === "UPDATE"
        ? "Install updates via SteamCMD; sleeping worlds remain sleeping, running worlds restart"
        : label;

      if (confirm && !isArmed) {
        return <button
          className="operation-button danger"
          key={`${action}-arm`}
          type="button"
          disabled={busy || pending}
          title={title}
          onClick={(event) => {
            event.preventDefault();
            setArmed(action);
          }}
        ><Icon aria-hidden="true" size={15} />{pending ? "Wait…" : label}</button>;
      }

      return <button
        className={action === "START" ? "operation-button" : "operation-button danger is-armed"}
        key={`${action}-confirm`}
        name="action"
        value={action}
        type="submit"
        disabled={busy || pending}
        title={isArmed ? `Click again to confirm ${label.toLowerCase()}` : title}
        onClick={() => { if (isArmed) window.setTimeout(() => setArmed(null), 0); }}
      ><Icon aria-hidden="true" size={15} />{pending ? "Wait…" : isArmed ? `Confirm ${label}?` : label}</button>;
    })}
    {armedControl && !pending ? (
      <div className="operation-confirm-bar" role="status" aria-live="polite">
        <span>Tap <strong>Confirm {armedControl.label}?</strong> again to queue this action.</span>
        <button
          className="operation-cancel"
          type="button"
          onClick={(event) => {
            event.preventDefault();
            setArmed(null);
          }}
        ><X aria-hidden="true" size={13} />Cancel</button>
      </div>
    ) : null}
  </>;
}
