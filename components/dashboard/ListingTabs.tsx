"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { GeneratedListing } from "@/types";
import { OverviewTab } from "./tabs/OverviewTab";
import { TitlesTab } from "./tabs/TitlesTab";
import { DescriptionsTab } from "./tabs/DescriptionsTab";
import { SeoTab } from "./tabs/SeoTab";
import { TagsTab } from "./tabs/TagsTab";
import { ImagesTab } from "./tabs/ImagesTab";
import { PricingTab } from "./tabs/PricingTab";
import { ExportTab } from "./tabs/ExportTab";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "titles", label: "Titles" },
  { id: "descriptions", label: "Descriptions" },
  { id: "seo", label: "SEO" },
  { id: "tags", label: "Tags" },
  { id: "images", label: "Images" },
  { id: "pricing", label: "Pricing" },
  { id: "export", label: "Export" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ListingTabs({ listing }: { listing: GeneratedListing }) {
  const [active, setActive] = useState<TabId>("overview");

  const tabContent: Record<TabId, React.ReactNode> = {
    overview: <OverviewTab listing={listing} />,
    titles: <TitlesTab listing={listing} />,
    descriptions: <DescriptionsTab listing={listing} />,
    seo: <SeoTab listing={listing} />,
    tags: <TagsTab listing={listing} />,
    images: <ImagesTab listing={listing} />,
    pricing: <PricingTab listing={listing} />,
    export: <ExportTab listing={listing} />,
  };

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-0.5 border-b border-border overflow-x-auto scrollbar-none pb-px mb-6">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActive(id)}
            className={cn(
              "shrink-0 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all duration-150",
              active === id
                ? "bg-background border border-border border-b-background text-foreground -mb-px"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div>{tabContent[active]}</div>
    </div>
  );
}
