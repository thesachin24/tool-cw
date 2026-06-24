import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import type { ExportRequest, GeneratedListing } from "@/types";

function generateAmazonCSV(listing: GeneratedListing): string {
  const rows = [
    {
      item_sku: `SKU-${Date.now()}`,
      item_name: listing.titles.amazon,
      brand_name: listing.brand,
      product_description: listing.descriptions.long,
      bullet_point1: listing.descriptions.short,
      bullet_point2: listing.seo.primaryKeywords.slice(0, 3).join(", "),
      bullet_point3: listing.tags.general.slice(0, 5).join(", "),
      standard_price: listing.pricing[1]?.price ?? "",
      main_image_url: "",
    },
  ];
  return Papa.unparse(rows);
}

function generateFlipkartCSV(listing: GeneratedListing): string {
  const rows = [
    {
      sku_id: `SKU-${Date.now()}`,
      product_title: listing.titles.flipkart,
      brand: listing.brand,
      description: listing.descriptions.long,
      selling_price: listing.pricing[1]?.price ?? "",
      mrp: listing.pricing[2]?.price ?? "",
      stock: "100",
    },
  ];
  return Papa.unparse(rows);
}

function generateShopifyCSV(listing: GeneratedListing): string {
  const rows = [
    {
      Handle: listing.productName.toLowerCase().replace(/\s+/g, "-"),
      Title: listing.titles.shopify,
      "Body (HTML)": `<p>${listing.descriptions.long}</p>`,
      Vendor: listing.brand,
      Type: listing.category,
      Tags: listing.tags.general.join(", "),
      Published: "TRUE",
      "Variant Price": listing.pricing[1]?.price ?? "",
      "Image Src": "",
    },
  ];
  return Papa.unparse(rows);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ExportRequest;
    const { listing, format } = body;

    if (!listing || !format) {
      return NextResponse.json({ error: "listing and format are required" }, { status: 400 });
    }

    if (format === "json") {
      return new NextResponse(JSON.stringify(listing, null, 2), {
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="${listing.productName}-listing.json"`,
        },
      });
    }

    let csv = "";
    let filename = "";

    if (format === "amazon-csv") {
      csv = generateAmazonCSV(listing);
      filename = `amazon-${listing.productName}.csv`;
    } else if (format === "flipkart-csv") {
      csv = generateFlipkartCSV(listing);
      filename = `flipkart-${listing.productName}.csv`;
    } else if (format === "shopify-csv") {
      csv = generateShopifyCSV(listing);
      filename = `shopify-${listing.productName}.csv`;
    }

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Export failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
