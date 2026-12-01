"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropdownProps {
  trigger: ReactNode;
  children: ReactNode;
  align?: "left" | "right";
  width?: string;
  triggerClassName?: string;
  title?: string;
  label?: string;
  side?: "top" | "bottom";
  interactive?: boolean;
}

export function Dropdown({ trigger, children, align = "right", width = "w-56", triggerClassName, title, label, side = "bottom", interactive = false }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("[role='menuitem']") ?? []);
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (interactive || !items.length || !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const current = items.indexOf(document.activeElement as HTMLElement);
      const next = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : e.key === "ArrowDown" ? (current + 1) % items.length : (current - 1 + items.length) % items.length;
      items[next]?.focus();
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    if (interactive) requestAnimationFrame(() => menuRef.current?.querySelector<HTMLElement>("[data-autofocus='true']")?.focus());
    else requestAnimationFrame(() => menuRef.current?.querySelector<HTMLElement>("[role='menuitem']")?.focus());
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, interactive]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        ref={triggerRef}
        aria-haspopup={interactive ? "dialog" : "menu"}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        title={title}
        onClick={() => setOpen((o) => !o)}
        className={cn("focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-2 focus-visible:ring-offset-card", triggerClassName)}
      >
        {trigger}
      </button>
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role={interactive ? "dialog" : "menu"}
          aria-label={interactive ? label : undefined}
          onClick={() => { if (!interactive) setOpen(false); }}
          className={cn(
            "cv-pop absolute z-50 rounded-xl border border-line bg-card p-1.5 shadow-pop",
            side === "top" ? "bottom-full mb-2" : "top-full mt-2",
            width,
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}

interface ItemProps {
  children: ReactNode;
  icon?: ReactNode;
  href?: string;
  danger?: boolean;
  active?: boolean;
  onClick?: () => void;
}

export function DropdownItem({ children, icon, href, danger, active, onClick }: ItemProps) {
  const cls = cn(
    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-soft focus-visible:bg-soft focus-visible:outline-none [&_svg]:size-4 [&_svg]:shrink-0",
    danger ? "text-danger" : "text-ink",
    active && "bg-primary-soft text-primary",
  );
  if (href)
    return (
      <Link role="menuitem" href={href} className={cls}>
        {icon}
        <span className="flex-1">{children}</span>
      </Link>
    );
  return (
    <button role="menuitem" type="button" onClick={onClick} className={cls}>
      {icon}
      <span className="flex-1">{children}</span>
      {active && <Check />}
    </button>
  );
}

export const DropdownSeparator = () => <div className="my-1 h-px bg-line" />;

/** Compact select-style dropdown used by filter bars */
export function SelectDropdown({
  options,
  value,
  onChange,
  prefix,
  align = "left",
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  prefix?: string;
  align?: "left" | "right";
}) {
  return (
    <Dropdown
      align={align}
      width="w-48"
      label={prefix}
      triggerClassName="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-card px-3 text-[13px] font-medium text-ink transition-all hover:border-primary/25 hover:bg-soft active:translate-y-px"
      trigger={
        <>
          {prefix && <span className="text-muted">{prefix}</span>}
          <span>{value}</span>
          <ChevronDown className="size-3.5 text-muted" />
        </>
      }
    >
      {options.map((o) => (
        <DropdownItem key={o} active={o === value} onClick={() => onChange(o)}>
          {o}
        </DropdownItem>
      ))}
    </Dropdown>
  );
}
