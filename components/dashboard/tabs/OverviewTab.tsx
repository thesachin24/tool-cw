import type { GeneratedListing } from "@/types";
import { Badge } from "@/components/ui/Badge";

export function OverviewTab({ listing }: { listing: GeneratedListing }) {
  const fields = [
    { label: "Product Name", value: listing.productName },
    { label: "Brand", value: listing.brand },
    { label: "Category", value: listing.category },
    { label: "Material", value: listing.material },
    { label: "Target Audience", value: listing.audience },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {fields.map(({ label, value }) =>
          value ? (
            <div key={label} className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">{label}</p>
              <p className="text-base font-medium">{value}</p>
            </div>
          ) : null
        )}
      </div>

      {listing.variants?.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Variants</p>
          <div className="flex flex-wrap gap-2">
            {listing.variants.map((v) => (
              <Badge key={v} variant="secondary">{v}</Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
