"use client";

import { useState } from "react";
import { Download, Copy, Check, FileJson, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { GeneratedListing } from "@/types";
import { downloadBlob, copyToClipboard } from "@/lib/utils";
import toast from "react-hot-toast";

interface Props { listing: GeneratedListing }

export function ExportTab({ listing }: Props) {
  const [loading, setLoading] = useState<string>("");
  const [allCopied, setAllCopied] = useState(false);

  const exportCSV = async (format: "amazon-csv" | "flipkart-csv" | "shopify-csv") => {
    setLoading(format);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listing, format }),
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      downloadBlob(blob, `${format}-${listing.productName}.csv`);
      toast.success("CSV downloaded!");
    } catch {
      toast.error("Export failed");
    } finally {
      setLoading("");
    }
  };

  const exportJSON = async () => {
    setLoading("json");
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listing, format: "json" }),
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      downloadBlob(blob, `${listing.productName}-listing.json`);
      toast.success("JSON downloaded!");
    } catch {
      toast.error("Export failed");
    } finally {
      setLoading("");
    }
  };

  const copyAll = async () => {
    const text = [
      `Product: ${listing.productName}`,
      `\nAmazon Title:\n${listing.titles.amazon}`,
      `\nFlipkart Title:\n${listing.titles.flipkart}`,
      `\nShort Description:\n${listing.descriptions.short}`,
      `\nLong Description:\n${listing.descriptions.long}`,
      `\nKeywords:\n${listing.seo.primaryKeywords.join(", ")}`,
      `\nTags:\n${listing.tags.general.join(", ")}`,
    ].join("\n");
    await copyToClipboard(text);
    setAllCopied(true);
    toast.success("All content copied!");
    setTimeout(() => setAllCopied(false), 2000);
  };

  const exports = [
    { id: "amazon-csv" as const, label: "Export Amazon CSV", icon: FileText, color: "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400" },
    { id: "flipkart-csv" as const, label: "Export Flipkart CSV", icon: FileText, color: "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400" },
    { id: "shopify-csv" as const, label: "Export Shopify CSV", icon: FileText, color: "bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {exports.map(({ id, label, icon: Icon, color }) => (
          <button
            key={id}
            onClick={() => exportCSV(id)}
            disabled={!!loading}
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 hover:border-primary/30 hover:shadow-sm transition-all disabled:opacity-50"
          >
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${color}`}>
              {loading === id ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Icon className="h-4 w-4" />
              )}
            </div>
            <span className="text-sm font-medium text-left">{label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={exportJSON} loading={loading === "json"} className="gap-2">
          <FileJson className="h-4 w-4" /> Download JSON
        </Button>
        <Button variant="outline" onClick={copyAll} className="gap-2">
          {allCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          {allCopied ? "Copied!" : "Copy All"}
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <div className="flex items-start gap-3">
          <Download className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium">PDF Export</p>
            <p className="text-xs text-muted-foreground mt-0.5">PDF generation coming soon. Use Copy All or CSV export in the meantime.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
