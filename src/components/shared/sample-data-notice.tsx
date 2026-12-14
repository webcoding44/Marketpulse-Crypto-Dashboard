import { Info } from "lucide-react";

export function SampleDataNotice() {
  return (
    <aside role="note" className="flex items-start gap-2.5 rounded-lg border border-warning/25 bg-warning-soft/40 px-3.5 py-3 text-xs leading-5 text-muted">
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
      <p><span className="font-semibold text-ink">Illustrative data.</span> Values on this view are examples and may not reflect current market conditions.</p>
    </aside>
  );
}
