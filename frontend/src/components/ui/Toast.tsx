"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, Zap, Info, X } from "lucide-react";
import { useCascadeStore } from "@/store/cascade.store";

// ==============================================================
// Toast Notification System — Vision Pro Dark Glassmorphism
// ==============================================================

export type ToastKind = "success" | "warning" | "error" | "info";

export interface Toast {
  id: string;
  message: string;
  kind: ToastKind;
  timestamp: number;
}

const KIND_STYLES: Record<ToastKind, string> = {
  success: "border-emerald-500/40 bg-slate-900/90 shadow-glow-glass text-white border backdrop-blur-2xl",
  warning: "border-amber-500/40 bg-slate-900/90 shadow-glow-glass text-white border backdrop-blur-2xl",
  error:   "border-red-500/40 bg-slate-900/90 shadow-glow-glass text-white border backdrop-blur-2xl",
  info:    "border-sky-500/40 bg-slate-900/90 shadow-glow-glass text-white border backdrop-blur-2xl",
};

const KIND_ICON: Record<ToastKind, React.ElementType> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error:   Zap,
  info:    Info,
};

const KIND_TEXT: Record<ToastKind, string> = {
  success: "text-emerald-400",
  warning: "text-amber-400",
  error:   "text-red-400",
  info:    "text-sky-400",
};

interface ToastContainerProps {
  className?: string;
}

export function ToastContainer({ className }: ToastContainerProps) {
  const { toastQueue, dismissToast } = useCascadeStore() as any;

  if (!toastQueue?.length) return null;

  return (
    <div
      className={cn(
        "fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none",
        className
      )}
    >
      {(toastQueue as Toast[]).map((toast) => {
        const Icon = KIND_ICON[toast.kind];
        return (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex items-start gap-3.5 rounded-2xl px-4.5 py-4 shadow-2xl",
              "max-w-sm w-full animate-slide-in-right",
              KIND_STYLES[toast.kind]
            )}
          >
            <Icon className={cn("h-4.5 w-4.5 mt-0.5 flex-shrink-0", KIND_TEXT[toast.kind])} />
            <p className="flex-1 text-xs font-semibold text-white leading-relaxed">
              {toast.message}
            </p>
            <button
              onClick={() => dismissToast(toast.id)}
              className="flex-shrink-0 text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/** Hook: auto-dismiss toasts after 4 seconds */
export function useToastAutoDismiss() {
  const { toastQueue, dismissToast } = useCascadeStore() as any;
  const timerMap = useRef<Map<string, NodeJS.Timeout>>(new Map());

  useEffect(() => {
    if (!toastQueue) return;
    (toastQueue as Toast[]).forEach((toast: Toast) => {
      if (!timerMap.current.has(toast.id)) {
        const t = setTimeout(() => {
          dismissToast(toast.id);
          timerMap.current.delete(toast.id);
        }, 4000);
        timerMap.current.set(toast.id, t);
      }
    });
  }, [toastQueue, dismissToast]);
}
