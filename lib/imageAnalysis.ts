import type { ImageAnalysisResult } from "@/types";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

const VISION_MODELS = [
  "google/gemma-3-27b-it:free",
  "meta-llama/llama-3.2-11b-vision-instruct:free",
  "qwen/qwen2.5-vl-72b-instruct:free",
  "openrouter/auto",
];

const DEFAULT_RESULT: ImageAnalysisResult = {
  productType: "General Product",
  material: "Unknown",
  color: "Unknown",
  shape: "Regular",
  style: "Standard",
  category: "General",
  suggestedName: "Product",
  keyFeatures: ["Quality construction", "Versatile use", "Durable material"],
};

export async function analyzeProductImage(imageBase64: string): Promise<ImageAnalysisResult> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is not configured");

  const systemPrompt = `You are a product analysis expert. Analyze product images and return structured JSON data. Respond with valid JSON only, no markdown.`;

  const prompt = `Analyze this product image and return a JSON object with these fields:
{
  "productType": "specific product type",
  "material": "primary material",
  "color": "main color(s)",
  "shape": "shape description",
  "style": "style/design description",
  "category": "product category",
  "suggestedName": "suggested product name",
  "keyFeatures": ["feature1", "feature2", "feature3"]
}`;

  for (const model of VISION_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);

    let response: Response;
    try {
      response = await fetch(OPENROUTER_API_URL, {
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
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imageBase64}` } },
              ],
            },
          ],
          temperature: 0.3,
          max_tokens: 500,
        }),
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timer);
      console.warn(`Vision network error on ${model}:`, err);
      continue;
    }
    clearTimeout(timer);

    if (response.status === 429 || response.status === 404) continue;
    if (response.status === 401) throw new Error("Invalid OPENROUTER_API_KEY");
    if (!response.ok) continue;

    try {
      const data = await response.json();
      const content: string = data?.choices?.[0]?.message?.content ?? "";
      if (!content) continue;

      const fenceMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonStr = fenceMatch ? fenceMatch[1] : content.trim();
      return JSON.parse(jsonStr) as ImageAnalysisResult;
    } catch {
      continue;
    }
  }

  console.warn("All vision models failed, returning defaults");
  return DEFAULT_RESULT;
}

export async function analyzeProductUrl(url: string): Promise<ImageAnalysisResult> {
  return {
    ...DEFAULT_RESULT,
    suggestedName: url.split("/").pop()?.split("?")[0]?.replace(/-/g, " ") ?? "Product",
  };
}
