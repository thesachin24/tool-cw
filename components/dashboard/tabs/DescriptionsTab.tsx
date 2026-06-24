"use client";

import { Copy, Check } from "lucide-react";
import { useState } from "react";
import type { GeneratedListing } from "@/types";
import { copyToClipboard } from "@/lib/utils";
import toast from "react-hot-toast";

const SECTIONS = [
  { key: "short" as const, label: "Short Description" },
  { key: "long" as const, label: "Long Description" },
  { key: "premium" as const, label: "Premium Marketing" },
  { key: "technical" as const, label: "Technical Specification" },
  { key: "faq" as const, label: "FAQ" },
];

export function DescriptionsTab({ listing }: { listing: GeneratedListing }) {
  const [copied, setCopied] = useState<string>("");

  const handleCopy = async (text: string, key: string) => {
    await copyToClipboard(text);
    setCopied(key);
    toast.success("Copied!");
    setTimeout(() => setCopied(""), 2000);
  };

  return (
    <div className="space-y-4">
      {SECTIONS.map(({ key, label }) => {
        const text = listing.descriptions[key];
        if (!text) return null;
        const isCopied = copied === key;
        return (
          <div key={key} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">{label}</h3>
              <button
                onClick={() => handleCopy(text, key)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {isCopied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                {isCopied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{text}</p>
          </div>
        );
      })}
    </div>
  );
}
