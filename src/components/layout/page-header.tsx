import type { ReactNode } from "react";

interface Props {
  title: ReactNode;
  description?: string;
  actions?: ReactNode;
  badge?: ReactNode;
  leading?: ReactNode;
}

export function PageHeader({ title, description, actions, badge, leading }: Props) {
  return (
    <header className="mp-page-header flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        {leading}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[25px] font-semibold leading-tight tracking-[-.025em] text-ink sm:text-[28px]">{title}</h1>
            {badge}
          </div>
          {description && <p className="mt-1.5 max-w-[68ch] text-[13px] leading-5 text-muted">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
