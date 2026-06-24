import type { GeneratedListing, ProductDetails, ImageAnalysisResult } from "@/types";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

const FREE_MODELS = [
  "openrouter/auto",
  "meta-llama/llama-3.3-70b-instruct:free",
  "deepseek/deepseek-v3-base:free",
  "google/gemma-3-27b-it:free",
  "qwen/qwen3-235b-a22b:free",
  "mistralai/mistral-7b-instruct:free",
];

async function callOpenRouterWithModel(
  model: string,
  prompt: string,
  systemPrompt: string
): Promise<{ ok: boolean; text: string; status: number } | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is not configured");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
        "X-Title": "AI Ecommerce Listing Generator",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
      signal: controller.signal,
    });
    const text = await response.text();
    return { ok: response.ok, text, status: response.status };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`Network error calling ${model}: ${msg}`);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function callOpenRouter(prompt: string, systemPrompt: string): Promise<string> {
  let lastError = "";

  for (const model of FREE_MODELS) {
    const result = await callOpenRouterWithModel(model, prompt, systemPrompt);

    if (result === null) {
      lastError = `Network error on ${model}`;
      continue;
    }

    if (result.status === 401) {
      throw new Error("Invalid OPENROUTER_API_KEY. Check your .env.local file.");
    }

    if (result.status === 429 || result.status === 404) {
      lastError = `Model ${model} returned ${result.status}`;
      continue;
    }

    if (!result.ok) {
      lastError = `Model ${model} returned ${result.status}: ${result.text.slice(0, 200)}`;
      continue;
    }

    try {
      const parsed = JSON.parse(result.text);
      const content = parsed?.choices?.[0]?.message?.content ?? "";
      if (content) return content;
    } catch {
      lastError = `Failed to parse response from ${model}`;
    }
  }

  throw new Error(`All models failed. Last error: ${lastError}`);
}

function extractJSON(text: string): string {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();
  const braceStart = text.indexOf("{");
  const braceEnd = text.lastIndexOf("}");
  if (braceStart !== -1 && braceEnd !== -1) return text.slice(braceStart, braceEnd + 1);
  return text.trim();
}

export async function generateListing(
  productDetails: ProductDetails,
  imageAnalysis?: ImageAnalysisResult
): Promise<GeneratedListing> {
  const context = [
    imageAnalysis && `Image Analysis: ${JSON.stringify(imageAnalysis)}`,
    productDetails.name && `Product Name: ${productDetails.name}`,
    productDetails.category && `Category: ${productDetails.category}`,
    productDetails.brand && `Brand: ${productDetails.brand}`,
    productDetails.material && `Material: ${productDetails.material}`,
    productDetails.color && `Color: ${productDetails.color}`,
    productDetails.size && `Size: ${productDetails.size}`,
    productDetails.features && `Features: ${productDetails.features}`,
    productDetails.price && `Price: ${productDetails.price}`,
    productDetails.audience && `Target Audience: ${productDetails.audience}`,
    productDetails.customizable !== undefined && `Customizable: ${productDetails.customizable}`,
  ]
    .filter(Boolean)
    .join("\n");

  const systemPrompt = `You are an expert e-commerce product listing specialist with deep knowledge of Amazon, Flipkart, Meesho, Etsy, Shopify, and WooCommerce marketplaces. Generate comprehensive, SEO-optimized product listings. Always respond with valid JSON only, no markdown.`;

  const prompt = `Generate a complete product listing based on this information:
${context}

Return ONLY a valid JSON object with this exact structure:
{
  "productName": "string",
  "brand": "string",
  "category": "string",
  "material": "string",
  "variants": ["string"],
  "audience": "string",
  "titles": {
    "amazon": "string (max 200 chars, keyword-rich)",
    "flipkart": "string (max 100 chars)",
    "meesho": "string (max 80 chars)",
    "etsy": "string (max 140 chars, handmade feel)",
    "shopify": "string"
  },
  "descriptions": {
    "short": "string (50-100 words)",
    "long": "string (200-300 words)",
    "premium": "string (marketing-focused, 150 words)",
    "technical": "string (specs and details)",
    "faq": "string (3-5 Q&A pairs)"
  },
  "seo": {
    "primaryKeywords": ["string"],
    "secondaryKeywords": ["string"],
    "longTailKeywords": ["string"],
    "backendKeywords": ["string"],
    "trendingKeywords": ["string"],
    "seoScore": 85,
    "optimizationScore": 80
  },
  "tags": {
    "general": ["string"],
    "marketplace": {
      "amazon": ["string"],
      "flipkart": ["string"],
      "meesho": ["string"],
      "etsy": ["string"],
      "shopify": ["string"],
      "woocommerce": ["string"]
    },
    "hashtags": ["string"]
  },
  "imageSuggestions": [
    {"type": "string", "description": "string", "tips": ["string"]}
  ],
  "pricing": [
    {"type": "Budget", "price": "string", "rationale": "string"},
    {"type": "Competitive", "price": "string", "rationale": "string"},
    {"type": "Premium", "price": "string", "rationale": "string"},
    {"type": "Psychological", "price": "string", "rationale": "string"}
  ],
  "createdAt": "${new Date().toISOString()}"
}`;

  const raw = await callOpenRouter(prompt, systemPrompt);
  const jsonStr = extractJSON(raw);

  try {
    return JSON.parse(jsonStr) as GeneratedListing;
  } catch {
    throw new Error("Failed to parse AI response as JSON. Please try again.");
  }
}
