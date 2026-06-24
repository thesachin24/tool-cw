export type InputMethod = "image" | "name" | "url";
export type MarketplaceKey = "amazon" | "flipkart" | "meesho" | "etsy" | "shopify" | "woocommerce";

export interface ProductDetails {
  name?: string;
  url?: string;
  category?: string;
  brand?: string;
  material?: string;
  color?: string;
  size?: string;
  features?: string;
  price?: string;
  audience?: string;
  customizable?: boolean;
  imageBase64?: string;
  imageUrl?: string;
}

export interface ImageAnalysisResult {
  productType: string;
  material: string;
  color: string;
  shape: string;
  style: string;
  category: string;
  suggestedName: string;
  keyFeatures: string[];
}

export interface MarketplaceTitles {
  amazon: string;
  flipkart: string;
  meesho: string;
  etsy: string;
  shopify: string;
}

export interface Descriptions {
  short: string;
  long: string;
  premium: string;
  technical: string;
  faq: string;
}

export interface SeoData {
  primaryKeywords: string[];
  secondaryKeywords: string[];
  longTailKeywords: string[];
  backendKeywords: string[];
  trendingKeywords: string[];
  seoScore: number;
  optimizationScore: number;
}

export interface TagsData {
  general: string[];
  marketplace: Record<MarketplaceKey, string[]>;
  hashtags: string[];
}

export interface ImageSuggestion {
  type: string;
  description: string;
  tips: string[];
}

export interface PricingStrategy {
  type: string;
  price: string;
  rationale: string;
}

export interface GeneratedListing {
  productName: string;
  brand: string;
  category: string;
  material: string;
  variants: string[];
  audience: string;
  titles: MarketplaceTitles;
  descriptions: Descriptions;
  seo: SeoData;
  tags: TagsData;
  imageSuggestions: ImageSuggestion[];
  pricing: PricingStrategy[];
  createdAt: string;
}

export interface GenerateListingRequest {
  productDetails: ProductDetails;
  imageAnalysis?: ImageAnalysisResult;
}

export interface GenerateListingResponse {
  success: boolean;
  data?: GeneratedListing;
  error?: string;
}

export interface ImageAnalysisRequest {
  imageBase64?: string;
  imageUrl?: string;
}

export interface ImageAnalysisResponse {
  success: boolean;
  data?: ImageAnalysisResult;
  error?: string;
}

export interface ExportRequest {
  listing: GeneratedListing;
  format: "amazon-csv" | "flipkart-csv" | "shopify-csv" | "json";
}

export interface HistoryItem {
  id: string;
  productName: string;
  category: string;
  createdAt: string;
  listing: GeneratedListing;
}
