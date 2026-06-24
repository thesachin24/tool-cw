"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Link2, Type, ChevronDown, Loader2, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn, fileToBase64 } from "@/lib/utils";
import type { ProductDetails, InputMethod, GeneratedListing, ImageAnalysisResult } from "@/types";
import toast from "react-hot-toast";

interface Props {
  onGenerated: (listing: GeneratedListing) => void;
}

const CATEGORIES = ["Electronics", "Fashion", "Home & Kitchen", "Beauty", "Sports", "Toys", "Books", "Automotive", "Jewelry", "Art & Crafts", "Food", "Other"];

export function ProductInput({ onGenerated }: Props) {
  const [method, setMethod] = useState<InputMethod>("image");
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showOptional, setShowOptional] = useState(false);
  const [preview, setPreview] = useState<string>("");
  const [imageBase64, setImageBase64] = useState<string>("");
  const [imageAnalysis, setImageAnalysis] = useState<ImageAnalysisResult | null>(null);
  const [details, setDetails] = useState<ProductDetails>({});

  const set = (patch: Partial<ProductDetails>) => setDetails((p) => ({ ...p, ...patch }));

  const onDrop = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    const b64 = await fileToBase64(file);
    setImageBase64(b64);

    setAnalyzing(true);
    try {
      const res = await fetch("/api/image-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: b64 }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setImageAnalysis(data.data);
        set({ name: data.data.suggestedName, category: data.data.category, material: data.data.material, color: data.data.color });
        toast.success("Image analyzed successfully");
      }
    } catch {
      toast.error("Could not analyze image");
    } finally {
      setAnalyzing(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
    multiple: false,
  });

  const handleGenerate = async () => {
    if (method === "image" && !imageBase64) { toast.error("Please upload a product image"); return; }
    if (method === "name" && !details.name?.trim()) { toast.error("Please enter a product name"); return; }
    if (method === "url" && !details.url?.trim()) { toast.error("Please enter a product URL"); return; }

    setLoading(true);
    try {
      const res = await fetch("/api/generate-listing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productDetails: { ...details, imageBase64: method === "image" ? imageBase64 : undefined },
          imageAnalysis: imageAnalysis ?? undefined,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error ?? "Generation failed");
      onGenerated(data.data);
      toast.success("Listing generated!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Method tabs */}
      <div className="flex gap-1 rounded-xl bg-muted p-1">
        {([
          { id: "image" as const, icon: UploadCloud, label: "Upload Image" },
          { id: "name" as const, icon: Type, label: "Product Name" },
          { id: "url" as const, icon: Link2, label: "Product URL" },
        ] as const).map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setMethod(id)}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-all",
              method === id ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Image upload */}
      {method === "image" && (
        <div>
          {preview ? (
            <div className="relative rounded-xl overflow-hidden border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Product" className="w-full max-h-64 object-contain bg-muted" />
              {analyzing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <div className="flex items-center gap-2 text-white">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="text-sm">Analyzing image…</span>
                  </div>
                </div>
              )}
              {imageAnalysis && !analyzing && (
                <div className="absolute top-2 right-2">
                  <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">✓ Analyzed</span>
                </div>
              )}
              <button
                onClick={() => { setPreview(""); setImageBase64(""); setImageAnalysis(null); }}
                className="absolute top-2 left-2 h-7 w-7 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div
              {...getRootProps()}
              className={cn(
                "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all",
                isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/30"
              )}
            >
              <input {...getInputProps()} />
              <UploadCloud className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="font-medium text-foreground">Drop your product image here</p>
              <p className="text-sm text-muted-foreground mt-1">or click to browse · PNG, JPG, WEBP</p>
            </div>
          )}
        </div>
      )}

      {/* Product name */}
      {method === "name" && (
        <Input
          label="Product Name"
          placeholder="e.g. Handmade Wooden Serving Board"
          value={details.name ?? ""}
          onChange={(e) => set({ name: e.target.value })}
        />
      )}

      {/* Product URL */}
      {method === "url" && (
        <Input
          label="Product URL"
          type="url"
          placeholder="https://amazon.in/dp/..."
          value={details.url ?? ""}
          onChange={(e) => set({ url: e.target.value })}
        />
      )}

      {/* Optional details */}
      <div>
        <button
          onClick={() => setShowOptional(!showOptional)}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronDown className={cn("h-4 w-4 transition-transform", showOptional && "rotate-180")} />
          Optional Details
        </button>

        {showOptional && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Category</label>
              <select
                value={details.category ?? ""}
                onChange={(e) => set({ category: e.target.value })}
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <Input label="Brand" placeholder="Brand name" value={details.brand ?? ""} onChange={(e) => set({ brand: e.target.value })} />
            <Input label="Material" placeholder="e.g. Cotton, Steel, Wood" value={details.material ?? ""} onChange={(e) => set({ material: e.target.value })} />
            <Input label="Color" placeholder="e.g. Red, Navy Blue" value={details.color ?? ""} onChange={(e) => set({ color: e.target.value })} />
            <Input label="Size / Dimensions" placeholder="e.g. M, L, 10×5 cm" value={details.size ?? ""} onChange={(e) => set({ size: e.target.value })} />
            <Input label="Price (₹ or $)" placeholder="e.g. 499" value={details.price ?? ""} onChange={(e) => set({ price: e.target.value })} />
            <Input label="Target Audience" placeholder="e.g. Women 25-40" value={details.audience ?? ""} onChange={(e) => set({ audience: e.target.value })} />
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Key Features</label>
              <textarea
                rows={2}
                placeholder="List key features, separated by commas"
                value={details.features ?? ""}
                onChange={(e) => set({ features: e.target.value })}
                className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
              />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <input
                type="checkbox"
                id="customizable"
                checked={details.customizable ?? false}
                onChange={(e) => set({ customizable: e.target.checked })}
                className="h-4 w-4 rounded border-input"
              />
              <label htmlFor="customizable" className="text-sm font-medium text-foreground">Product is customizable</label>
            </div>
          </div>
        )}
      </div>

      <Button
        onClick={handleGenerate}
        loading={loading}
        disabled={analyzing}
        size="lg"
        className="w-full gap-2 h-12 text-base font-semibold"
      >
        <Sparkles className="h-5 w-5" />
        {loading ? "Generating Listing…" : "Generate Listing"}
      </Button>
    </div>
  );
}
