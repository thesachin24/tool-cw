import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GeneratedListing, HistoryItem } from "@/types";
import { generateId } from "@/lib/utils";

interface ListingStore {
  history: HistoryItem[];
  currentListing: GeneratedListing | null;
  setCurrentListing: (listing: GeneratedListing | null) => void;
  addToHistory: (listing: GeneratedListing) => void;
  removeFromHistory: (id: string) => void;
  clearHistory: () => void;
}

export const useListingStore = create<ListingStore>()(
  persist(
    (set) => ({
      history: [],
      currentListing: null,
      setCurrentListing: (listing) => set({ currentListing: listing }),
      addToHistory: (listing) =>
        set((state) => ({
          history: [
            {
              id: generateId(),
              productName: listing.productName,
              category: listing.category,
              createdAt: listing.createdAt,
              listing,
            },
            ...state.history.slice(0, 49),
          ],
        })),
      removeFromHistory: (id) =>
        set((state) => ({
          history: state.history.filter((item) => item.id !== id),
        })),
      clearHistory: () => set({ history: [] }),
    }),
    { name: "listing-store" }
  )
);
