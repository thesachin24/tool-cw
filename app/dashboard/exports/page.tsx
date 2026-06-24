"use client";

import { Download, Package } from "lucide-react";
import { useListingStore } from "@/hooks/useListingStore";
import { ExportTab } from "@/components/dashboard/tabs/ExportTab";

export default function ExportsPage() {
  const { history } = useListingStore();
  const latest = history[0];

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Download className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold">Exports</h1>
        </div>
        <p className="text-muted-foreground">Download your latest listing as CSV or JSON.</p>
      </div>

      {latest ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-muted/30 p-4">
            <p className="text-xs text-muted-foreground mb-0.5">Exporting</p>
            <p className="font-semibold">{latest.productName}</p>
          </div>
          <ExportTab listing={latest.listing} />
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-20 text-muted-foreground">
          <Package className="h-12 w-12" />
          <p className="font-medium">No listings to export</p>
          <p className="text-sm">Generate a listing first, then come back to export it.</p>
        </div>
      )}
    </div>
  );
}
