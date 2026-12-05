"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-2xl",
}: ModalProps) {
  React.useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          "relative w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-[#26372C] bg-[#0A120D] shadow-[0_24px_70px_rgba(0,0,0,0.85)]",
          maxWidthClass
        )}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#26372C] bg-[#0A120D]/95 px-6 py-4 backdrop-blur-md">
          <div>
            <h2 className="text-lg font-bold text-[#F5F7F5]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-[#A3ADA5]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg border border-[#26372C] p-1.5 text-[#A3ADA5] transition-colors hover:border-[#00C853] hover:text-[#F5F7F5] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
