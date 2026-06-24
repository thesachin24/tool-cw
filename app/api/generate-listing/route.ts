import { NextRequest, NextResponse } from "next/server";
import { generateListing } from "@/lib/ai";
import type { GenerateListingRequest, GenerateListingResponse } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateListingRequest;

    if (!body.productDetails) {
      return NextResponse.json<GenerateListingResponse>(
        { success: false, error: "Product details are required." },
        { status: 400 }
      );
    }

    const listing = await generateListing(body.productDetails, body.imageAnalysis);

    return NextResponse.json<GenerateListingResponse>({ success: true, data: listing });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate listing";
    console.error("[generate-listing]", message);

    if (message.includes("OPENROUTER_API_KEY")) {
      return NextResponse.json<GenerateListingResponse>(
        { success: false, error: "OpenRouter API key is not configured. Add OPENROUTER_API_KEY to your .env.local file." },
        { status: 500 }
      );
    }

    return NextResponse.json<GenerateListingResponse>(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
