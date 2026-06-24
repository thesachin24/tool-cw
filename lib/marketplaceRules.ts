import type { MarketplaceKey } from "@/types";

export interface MarketplaceConfig {
  name: string;
  titleMaxLength: number;
  color: string;
  badgeClass: string;
  csvHeaders: string[];
}

export const MARKETPLACE_CONFIGS: Record<MarketplaceKey, MarketplaceConfig> = {
  amazon: {
    name: "Amazon",
    titleMaxLength: 200,
    color: "#FF9900",
    badgeClass: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    csvHeaders: ["item_sku", "item_name", "brand_name", "product_description", "bullet_point1", "bullet_point2", "bullet_point3", "standard_price", "main_image_url"],
  },
  flipkart: {
    name: "Flipkart",
    titleMaxLength: 100,
    color: "#2874F0",
    badgeClass: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    csvHeaders: ["sku_id", "product_title", "brand", "description", "selling_price", "mrp", "stock"],
  },
  meesho: {
    name: "Meesho",
    titleMaxLength: 80,
    color: "#F43397",
    badgeClass: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
    csvHeaders: ["catalog_name", "product_name", "description", "price", "color", "size"],
  },
  etsy: {
    name: "Etsy",
    titleMaxLength: 140,
    color: "#F1641E",
    badgeClass: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
    csvHeaders: ["title", "description", "price", "quantity", "tags", "materials", "image1"],
  },
  shopify: {
    name: "Shopify",
    titleMaxLength: 255,
    color: "#96BF48",
    badgeClass: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    csvHeaders: ["Handle", "Title", "Body (HTML)", "Vendor", "Type", "Tags", "Published", "Variant Price", "Image Src"],
  },
  woocommerce: {
    name: "WooCommerce",
    titleMaxLength: 255,
    color: "#7F54B3",
    badgeClass: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    csvHeaders: ["ID", "Type", "SKU", "Name", "Published", "Description", "Short description", "Regular price", "Images"],
  },
};

export function getMarketplaceBadgeClass(marketplace: MarketplaceKey): string {
  return MARKETPLACE_CONFIGS[marketplace]?.badgeClass ?? "bg-gray-100 text-gray-700";
}

export function validateTitleLength(title: string, marketplace: MarketplaceKey): boolean {
  return title.length <= MARKETPLACE_CONFIGS[marketplace].titleMaxLength;
}
