"use client";

import { useState } from "react";
import { PlusCircle, Sparkles } from "lucide-react";
import { ProductInput } from "@/components/dashboard/ProductInput";
import { ListingTabs } from "@/components/dashboard/ListingTabs";
import { useListingStore } from "@/hooks/useListingStore";
import type { GeneratedListing } from "@/types";

export default function NewListingPage() {
  const [listing, setListing] = useState<GeneratedListing | null>(null);
  const { addToHistory } = useListingStore();

  const handleGenerated = (l: GeneratedListing) => {
    setListing(l);
    addToHistory(l);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <PlusCircle className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold">New Listing</h1>
        </div>
        <p className="text-muted-foreground">Upload a product image or enter details to generate marketplace listings.</p>
      </div>

      {listing ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-lg">{listing.productName}</h2>
            </div>
            <button
              onClick={() => setListing(null)}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
            >
              Start new listing
            </button>
          </div>
          <ListingTabs listing={listing} />
        </div>
      ) : (
        <ProductInput onGenerated={handleGenerated} />
      )}
    </div>
  );
}
