"use client";

import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/field";

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  ariaLabel?: string;
}

export function SearchInput({ value, onChange, placeholder = "Search…", className, size = "md", ariaLabel }: Props) {
  const h = { sm: "h-8 text-[13px]", md: "h-9 text-[13px]", lg: "h-12 text-[15px]" }[size];
  return (
    <div className={cn("group relative flex items-center", className)}>
      <Search className={cn("pointer-events-none absolute left-3 text-muted", size === "lg" ? "size-5" : "size-4")} aria-hidden />
      <Input
        type="search"
        value={value}
        aria-label={ariaLabel ?? placeholder}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "min-h-11 w-full rounded-lg border border-line bg-card pl-9 pr-9 text-ink shadow-sm shadow-black/[0.02] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden",
          size === "lg" && "pl-11",
          h,
        )}
      />
      {value ? (
        <button type="button" onClick={() => onChange("")} aria-label="Clear search" className="absolute right-0 inline-flex size-11 items-center justify-center rounded-lg text-muted hover:bg-soft hover:text-ink">
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
