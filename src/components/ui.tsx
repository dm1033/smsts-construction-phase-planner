import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "lg";
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] font-semibold transition-all duration-150 disabled:opacity-50 active:scale-[0.98]",
        size === "sm" && "h-9 px-3 text-sm",
        size === "md" && "h-11 px-4 text-sm",
        size === "lg" && "h-12 px-5 text-base",
        variant === "primary" &&
          "bg-primary text-primary-fg shadow-md shadow-primary/25 hover:brightness-110",
        variant === "secondary" &&
          "bg-surface text-fg border border-border hover:bg-surface-2 card-elevated",
        variant === "ghost" && "bg-transparent text-muted hover:bg-surface-2 hover:text-fg",
        variant === "danger" && "bg-danger text-primary-fg hover:brightness-110",
        variant === "success" && "bg-success text-primary-fg hover:brightness-110",
        className,
      )}
      {...props}
    />
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-xl)] border border-border bg-surface p-5 card-elevated",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warn" | "danger" | "info";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums",
        tone === "neutral" && "bg-surface-2 text-muted border border-border",
        tone === "success" && "bg-success/15 text-success border border-success/25",
        tone === "warn" && "bg-warn/15 text-warn border border-warn/30",
        tone === "danger" && "bg-danger/15 text-danger border border-danger/25",
        tone === "info" && "bg-info/15 text-info border border-info/25",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-[var(--radius-md)] border border-border bg-surface px-3 text-sm text-fg placeholder:text-subtle outline-none focus:border-primary focus:ring-2 focus:ring-primary/20",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-[100px] w-full rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-y",
        className,
      )}
      {...props}
    />
  );
}

export function Label({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block text-xs font-semibold text-muted mb-1.5", className)}>
      {children}
    </label>
  );
}

export function ProgressBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="h-2.5 w-full rounded-full bg-surface-3 overflow-hidden border border-border/60">
      <div
        className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-[width] duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
