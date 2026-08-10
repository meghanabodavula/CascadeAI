"use client";

import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCascadeStore } from "@/store/cascade.store";

// ==============================================================
// AlertBell — Unread alert count indicator in TopNav
// ==============================================================

interface AlertBellProps {
  className?: string;
}

export function AlertBell({ className }: AlertBellProps) {
  const { unreadAlertCount, markAlertsRead } = useCascadeStore();

  // TODO: Open alert panel / drawer on click (Phase 2)
  function handleClick() {
    markAlertsRead();
  }

  return (
    <button
      onClick={handleClick}
      aria-label={`${unreadAlertCount} unread alerts`}
      className={cn(
        "relative flex h-8 w-8 items-center justify-center rounded-lg",
        "text-text-secondary hover:text-text-primary hover:bg-bg-elevated",
        "transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent-cyan/50",
        className
      )}
    >
      <Bell className="h-4 w-4" />

      {/* Unread badge */}
      {unreadAlertCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-state-failed text-[9px] font-bold text-white">
          {unreadAlertCount > 9 ? "9+" : unreadAlertCount}
        </span>
      )}
    </button>
  );
}
