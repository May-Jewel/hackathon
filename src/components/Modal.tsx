import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useLang } from "../context/LanguageContext";
import { cn } from "../lib/format";

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  wide = false,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  wide?: boolean;
  footer?: ReactNode;
}) {
  const { t } = useLang();
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 animate-fade-in bg-plum/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "relative flex max-h-[92dvh] w-full animate-scale-in flex-col overflow-hidden rounded-t-[28px] bg-paper shadow-lift sm:max-h-[88dvh] sm:rounded-[28px]",
          wide ? "sm:max-w-4xl" : "sm:max-w-2xl",
        )}
      >
        <div className="flex items-start justify-between gap-6 border-b border-ink/[0.07] px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <h2 className="font-display text-[22px] leading-tight text-ink sm:text-[26px]">{title}</h2>
            {subtitle && <p className="mt-1 text-[12.5px] text-ink-soft">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label={t("common.close")}
            className="rounded-full p-2 text-ink-soft transition hover:bg-ink/5 hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">{children}</div>
        {footer && (
          <div className="border-t border-ink/[0.07] bg-cream/50 px-5 py-4 sm:px-7">{footer}</div>
        )}
      </div>
    </div>,
    document.body,
  );
}
