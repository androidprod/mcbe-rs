import { useLayoutEffect, useRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { sound } from "../../lib/mc/sound";

export interface OreButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
}

export function OreButton({
  variant = "secondary",
  size = "md",
  className = "",
  children,
  onClick,
  ...rest
}: OreButtonProps) {
  const variantClass =
    variant === "primary"
      ? "ore-btn--primary"
      : variant === "danger"
        ? "ore-btn--danger"
        : "";
  const sizeClass =
    size === "sm" ? "ore-btn--sm" : size === "lg" ? "ore-btn--lg" : "";

  return (
    <button
      type="button"
      className={`ore-btn ${variantClass} ${sizeClass} ${className}`.trim()}
      onClick={(e) => {
        sound.playClick();
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

export function OrePanel({
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`ore-panel ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}

export interface OreDialogProps {
  open: boolean;
  title: string;
  onClose?: () => void;
  children: ReactNode;
}

export function OreDialog({ open, title, onClose, children }: OreDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  if (!open) return null;
  return (
    <dialog ref={ref} className="ore-panel ore-modal" aria-label={title}
      onCancel={(event) => { event.preventDefault(); onClose?.(); }}>
        <div className="ore-modal__header">
          <h2 className="ore-modal__title">{title}</h2>
          {onClose && (
            <OreButton size="sm" onClick={onClose} aria-label="閉じる">
              ✕
            </OreButton>
          )}
        </div>
        <div className="ore-modal__body">{children}</div>
    </dialog>
  );
}

export interface OreToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export function OreToggle({ checked, onChange, label }: OreToggleProps) {
  return (
    <label className="ore-toggle">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="ore-toggle__track" data-checked={checked}>
        <span className="ore-toggle__thumb" />
      </span>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{label}</span>
    </label>
  );
}

export interface OreBadgeProps {
  state: "online" | "offline" | "error";
  label: string;
}

export function OreBadge({ state, label }: OreBadgeProps) {
  return (
    <span className="ore-badge">
      <span className="ore-badge__dot" data-state={state} />
      <span>{label}</span>
    </span>
  );
}
