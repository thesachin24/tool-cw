import type { GeneratedListing } from "@/types";
import { Tag } from "lucide-react";

const ICONS: Record<string, string> = {
  Budget: "💰",
  Competitive: "⚡",
  Premium: "💎",
  Psychological: "🧠",
};

export function PricingTab({ listing }: { listing: GeneratedListing }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {listing.pricing?.map((p, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{ICONS[p.type] ?? "🏷️"}</span>
            <span className="text-sm font-semibold text-muted-foreground">{p.type}</span>
          </div>
          <p className="text-2xl font-bold">{p.price}</p>
          <p className="text-xs text-muted-foreground">{p.rationale}</p>
        </div>
      ))}

      {!listing.pricing?.length && (
        <div className="sm:col-span-2 flex flex-col items-center gap-3 py-10 text-muted-foreground">
          <Tag className="h-10 w-10" />
          <p>No pricing data available</p>
        </div>
      )}
    </div>
  );
}
