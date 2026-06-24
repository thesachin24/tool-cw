import type { GeneratedListing } from "@/types";
import { getScoreBg } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

const KEYWORD_SECTIONS = [
  { key: "primaryKeywords" as const, label: "Primary Keywords" },
  { key: "secondaryKeywords" as const, label: "Secondary Keywords" },
  { key: "longTailKeywords" as const, label: "Long-Tail Keywords" },
  { key: "backendKeywords" as const, label: "Backend Keywords" },
  { key: "trendingKeywords" as const, label: "Trending Keywords" },
];

export function SeoTab({ listing }: { listing: GeneratedListing }) {
  const { seo } = listing;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">SEO Score</p>
          <p className={`text-3xl font-bold ${getScoreBg(seo.seoScore)}`}>{seo.seoScore}</p>
          <p className="text-xs text-muted-foreground mt-1">out of 100</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">Optimization</p>
          <p className={`text-3xl font-bold ${getScoreBg(seo.optimizationScore)}`}>{seo.optimizationScore}</p>
          <p className="text-xs text-muted-foreground mt-1">out of 100</p>
        </div>
      </div>

      {KEYWORD_SECTIONS.map(({ key, label }) => {
        const kws = seo[key];
        if (!kws?.length) return null;
        return (
          <div key={key} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{label}</p>
            <div className="flex flex-wrap gap-2">
              {kws.map((kw) => (
                <Badge key={kw} variant="secondary" className="text-xs">{kw}</Badge>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
