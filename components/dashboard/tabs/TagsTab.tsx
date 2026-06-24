import type { GeneratedListing } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { MARKETPLACE_CONFIGS } from "@/lib/marketplaceRules";
import type { MarketplaceKey } from "@/types";

export function TagsTab({ listing }: { listing: GeneratedListing }) {
  const { tags } = listing;

  return (
    <div className="space-y-4">
      {tags.general?.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">General Tags</p>
          <div className="flex flex-wrap gap-2">
            {tags.general.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
          </div>
        </div>
      )}

      {tags.hashtags?.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Hashtags</p>
          <div className="flex flex-wrap gap-2">
            {tags.hashtags.map((t) => (
              <Badge key={t} className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">{t.startsWith("#") ? t : `#${t}`}</Badge>
            ))}
          </div>
        </div>
      )}

      {Object.entries(tags.marketplace ?? {}).map(([market, mTags]) => {
        if (!mTags?.length) return null;
        const key = market as MarketplaceKey;
        const config = MARKETPLACE_CONFIGS[key];
        return (
          <div key={market} className="rounded-xl border border-border bg-card p-4">
            <p className={`text-xs font-bold px-2.5 py-1 rounded-full inline-block mb-3 ${config.badgeClass}`}>{config.name}</p>
            <div className="flex flex-wrap gap-2">
              {mTags.map((t: string) => <Badge key={t} variant="outline">{t}</Badge>)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
