import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";

export function ErrorState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <span className="mb-4 flex size-12 items-center justify-center rounded-[14px] border border-danger/15 bg-danger-soft text-danger [&_svg]:size-5">
        <TriangleAlert aria-hidden="true" />
      </span>
      <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
      {description && <p className="mt-1.5 max-w-sm text-[13px] leading-5 text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
