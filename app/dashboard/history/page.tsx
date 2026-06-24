"use client";

import { useState } from "react";
import { History, Trash2, ArrowRight, Package } from "lucide-react";
import { useListingStore } from "@/hooks/useListingStore";
import { ListingTabs } from "@/components/dashboard/ListingTabs";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";
import type { HistoryItem } from "@/types";

export default function HistoryPage() {
  const { history, removeFromHistory, clearHistory } = useListingStore();
  const [selected, setSelected] = useState<HistoryItem | null>(null);

  if (selected) {
    return (
      <div className="p-6 lg:p-8 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">{selected.productName}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{formatDate(selected.createdAt)}</p>
          </div>
          <button
            onClick={() => setSelected(null)}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
          >
            ← Back to history
          </button>
        </div>
        <ListingTabs listing={selected.listing} />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <History className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold">History</h1>
          </div>
          <p className="text-muted-foreground">{history.length} listing{history.length !== 1 ? "s" : ""} generated</p>
        </div>
        {history.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearHistory} className="gap-1.5 text-destructive hover:text-destructive">
            <Trash2 className="h-3.5 w-3.5" /> Clear all
          </Button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-muted-foreground">
          <Package className="h-12 w-12" />
          <p className="text-base font-medium">No listings yet</p>
          <p className="text-sm">Generate your first listing to see it here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div key={item.id} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 hover:border-primary/30 transition-all">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Package className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{item.productName}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.category} · {formatDate(item.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => removeFromHistory(item.id)} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
                <button onClick={() => setSelected(item)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors">
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
