import type { GeneratedListing } from "@/types";
import { ImageIcon } from "lucide-react";

export function ImagesTab({ listing }: { listing: GeneratedListing }) {
  return (
    <div className="space-y-3">
      {listing.imageSuggestions?.map((img, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">{img.type}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{img.description}</p>
              {img.tips?.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {img.tips.map((tip, j) => (
                    <li key={j} className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <span className="mt-0.5 text-primary">•</span> {tip}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
