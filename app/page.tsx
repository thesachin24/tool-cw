import Link from "next/link";
import { Sparkles, ArrowRight, Check, Zap, Globe2, Tags, FileDown, Image, BarChart3 } from "lucide-react";

const features = [
  { icon: Sparkles, title: "AI Product Detection", desc: "Upload any image and our AI identifies material, color, style, and category automatically." },
  { icon: BarChart3, title: "SEO Optimization", desc: "Generate primary, secondary, long-tail, and trending keywords to maximize discoverability." },
  { icon: Globe2, title: "6 Marketplaces", desc: "Amazon, Flipkart, Meesho, Etsy, Shopify, and WooCommerce — all in one click." },
  { icon: Tags, title: "Smart Tags", desc: "30+ platform-specific tags and hashtags generated for every marketplace." },
  { icon: FileDown, title: "Export CSV", desc: "Download marketplace-ready CSV files for bulk uploads in seconds." },
  { icon: Image, title: "Image Suggestions", desc: "Get specific photography tips for main, lifestyle, infographic, and packaging shots." },
];

const steps = [
  { num: "01", title: "Upload or Enter Details", desc: "Drop a product photo or type the name. That's all you need." },
  { num: "02", title: "AI Analyzes & Generates", desc: "Our AI creates titles, descriptions, keywords, tags, and pricing in seconds." },
  { num: "03", title: "Export & Publish", desc: "Download CSV files or copy content directly to your marketplace dashboard." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b border-border sticky top-0 z-50 bg-background/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">ListingAI</span>
          </div>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Open Dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-4 py-1.5 text-xs font-medium text-muted-foreground mb-6">
          <Zap className="h-3.5 w-3.5" /> Powered by OpenRouter Free AI Models
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-tight mb-6">
          Generate Marketplace-Ready<br />
          <span className="text-muted-foreground">Product Listings in Seconds</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          Upload a product image or enter minimal details. Our AI generates complete, SEO-optimized listings for Amazon, Flipkart, Meesho, Etsy, Shopify, and WooCommerce instantly.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/dashboard/new-listing"
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-all hover:scale-[1.02] shadow-lg"
          >
            <Sparkles className="h-5 w-5" /> Generate Free Listing
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 rounded-xl border border-border px-8 py-3.5 text-base font-medium hover:bg-muted transition-all"
          >
            View Dashboard
          </Link>
        </div>
        <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground">
          {["No signup required", "Free AI models", "6 marketplaces"].map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-green-500" /> {t}
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-16 border-t border-border">
        <h2 className="text-2xl font-bold text-center mb-10">Everything You Need to Sell Online</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 hover:shadow-sm transition-all">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted mb-3">
                <Icon className="h-5 w-5 text-foreground" />
              </div>
              <h3 className="font-semibold mb-1.5">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 py-16 border-t border-border">
        <h2 className="text-2xl font-bold text-center mb-10">How It Works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {steps.map(({ num, title, desc }) => (
            <div key={num} className="text-center">
              <div className="text-4xl font-black text-muted/60 mb-3">{num}</div>
              <h3 className="font-semibold text-lg mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing placeholder */}
      <section className="max-w-6xl mx-auto px-6 py-16 border-t border-border">
        <h2 className="text-2xl font-bold text-center mb-3">Simple Pricing</h2>
        <p className="text-center text-muted-foreground mb-10">Start free, upgrade when you need more.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-3xl mx-auto">
          {[
            { name: "Free", price: "₹0", features: ["50 listings/month", "All 6 marketplaces", "CSV export", "AI image analysis"] },
            { name: "Pro", price: "₹499/mo", features: ["Unlimited listings", "Priority AI models", "PDF export", "API access"], featured: true },
            { name: "Team", price: "₹1,999/mo", features: ["Everything in Pro", "5 team members", "Custom models", "Priority support"] },
          ].map(({ name, price, features: f, featured }) => (
            <div key={name} className={`rounded-xl border p-5 ${featured ? "border-primary shadow-lg" : "border-border"}`}>
              {featured && <p className="text-xs font-bold text-primary mb-2 uppercase tracking-wide">Most Popular</p>}
              <h3 className="font-bold text-lg">{name}</h3>
              <p className="text-2xl font-black mt-1 mb-4">{price}</p>
              <ul className="space-y-2">
                {f.map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check className="h-3.5 w-3.5 text-green-500 shrink-0" /> {feat}
                  </li>
                ))}
              </ul>
              <Link href="/dashboard/new-listing" className={`mt-5 flex w-full items-center justify-center rounded-lg py-2.5 text-sm font-medium transition-colors ${featured ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border hover:bg-muted"}`}>
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-16 border-t border-border text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to List Faster?</h2>
        <p className="text-muted-foreground mb-8">Join sellers who save hours every week with AI-generated listings.</p>
        <Link href="/dashboard/new-listing" className="inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-all hover:scale-[1.02] shadow-lg">
          <Sparkles className="h-5 w-5" /> Generate Your First Listing Free
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary">
              <Sparkles className="h-3 w-3 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sm">ListingAI</span>
          </div>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} ListingAI. Built with Next.js, Tailwind, and OpenRouter.</p>
        </div>
      </footer>
    </div>
  );
}
