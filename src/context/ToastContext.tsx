import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useLang } from "./LanguageContext";
import { cn } from "../lib/format";

type Tone = "success" | "error" | "info";

interface Toast {
  id: number;
  message: string;
  tone: Tone;
}

interface ToastValue {
  toast: (message: string, tone?: Tone) => void;
}

const ToastContext = createContext<ToastValue | null>(null);

const toneStyles: Record<Tone, { icon: typeof Info; className: string }> = {
  success: { icon: CheckCircle2, className: "text-sage" },
  error: { icon: AlertCircle, className: "text-berry" },
  info: { icon: Info, className: "text-gold" },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useLang();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, tone: Tone = "success") => {
      counter.current += 1;
      const id = counter.current;
      setToasts((current) => [...current.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== id));
      }, 4200);
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[92px] z-[80] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6 lg:bottom-6"
      >
        {toasts.map((item) => {
          const Icon = toneStyles[item.tone].icon;
          return (
            <div
              key={item.id}
              className="pointer-events-auto flex w-full max-w-sm animate-slide-in items-start gap-3 rounded-2xl border border-ink/10 bg-paper/95 px-4 py-3 shadow-lift backdrop-blur"
            >
              <Icon size={17} className={cn("mt-0.5 shrink-0", toneStyles[item.tone].className)} />
              <p className="flex-1 text-[13px] leading-relaxed text-ink">{item.message}</p>
              <button
                onClick={() => dismiss(item.id)}
                aria-label={t("common.dismiss")}
                className="rounded-full p-1 text-ink-soft transition hover:bg-ink/5 hover:text-ink"
              >
                <X size={13} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastValue {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast must be used inside ToastProvider");
  return value;
}
