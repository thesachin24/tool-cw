"use client";

import { Copy, Check } from "lucide-react";
import { useState } from "react";
import type { GeneratedListing } from "@/types";
import { MARKETPLACE_CONFIGS } from "@/lib/marketplaceRules";
import { copyToClipboard } from "@/lib/utils";
import toast from "react-hot-toast";

export function TitlesTab({ listing }: { listing: GeneratedListing }) {
  const [copied, setCopied] = useState<string>("");

  const handleCopy = async (text: string, key: string) => {
    await copyToClipboard(text);
    setCopied(key);
    toast.success("Copied!");
    setTimeout(() => setCopied(""), 2000);
  };

  const entries = Object.entries(listing.titles) as [keyof typeof listing.titles, string][];

  return (
    <div className="space-y-3">
      {entries.map(([market, title]) => {
        const config = MARKETPLACE_CONFIGS[market];
        const isCopied = copied === market;
        const overLimit = title.length > config.titleMaxLength;
        return (
          <div key={market} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${config.badgeClass}`}>
                {config.name}
              </span>
              <div className="flex items-center gap-2">
                <span className={`text-xs ${overLimit ? "text-destructive" : "text-muted-foreground"}`}>
                  {title.length}/{config.titleMaxLength}
                </span>
                <button
                  onClick={() => handleCopy(title, market)}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {isCopied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                  {isCopied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
            <p className="text-sm font-medium leading-relaxed">{title}</p>
          </div>
        );
      })}
    </div>
  );
}
