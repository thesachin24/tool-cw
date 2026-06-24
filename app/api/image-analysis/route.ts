import { NextRequest, NextResponse } from "next/server";
import { analyzeProductImage, analyzeProductUrl } from "@/lib/imageAnalysis";
import type { ImageAnalysisRequest, ImageAnalysisResponse, ImageAnalysisResult } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ImageAnalysisRequest;
    const { imageBase64, imageUrl } = body;

    if (!imageBase64 && !imageUrl) {
      return NextResponse.json<ImageAnalysisResponse>(
        { success: false, error: "Either imageBase64 or imageUrl is required." },
        { status: 400 }
      );
    }

    let result;
    if (imageBase64) {
      result = await analyzeProductImage(imageBase64);
    } else if (imageUrl) {
      result = await analyzeProductUrl(imageUrl);
    }

    return NextResponse.json<ImageAnalysisResponse>({ success: true, data: result as ImageAnalysisResult });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to analyze image";
    console.error("[image-analysis]", message);
    return NextResponse.json<ImageAnalysisResponse>(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
