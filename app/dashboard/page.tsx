import Link from "next/link";
import { PlusCircle, History, Download, Sparkles, Tag, ArrowRight } from "lucide-react";

const quickLinks = [
  {
    href: "/dashboard/new-listing",
    icon: PlusCircle,
    title: "New Listing",
    description: "Generate a marketplace-ready listing from an image or product details.",
    color: "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400",
  },
  {
    href: "/dashboard/keychain",
    icon: Tag,
    title: "Keychain Maker",
    description: "Design custom keychain tags with text, colors, and backgrounds.",
    color: "bg-violet-50 text-violet-600 dark:bg-violet-900/20 dark:text-violet-400",
  },
  {
    href: "/dashboard/history",
    icon: History,
    title: "History",
    description: "Browse and reuse your previously generated listings.",
    color: "bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400",
  },
  {
    href: "/dashboard/exports",
    icon: Download,
    title: "Exports",
    description: "Download your listings as Amazon, Flipkart, or Shopify CSV files.",
    color: "bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400",
  },
];

export default function DashboardPage() {
  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold">Dashboard</h1>
        </div>
        <p className="text-muted-foreground">Welcome back! What would you like to create today?</p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {quickLinks.map(({ href, icon: Icon, title, description, color }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-start gap-4 rounded-xl border border-border bg-card p-5 hover:border-primary/30 hover:shadow-md transition-all duration-200"
          >
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-foreground">{title}</h3>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
              </div>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{description}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Stats placeholder */}
      <div className="mt-8 grid grid-cols-3 gap-4">
        {[
          { label: "Listings Generated", value: "—" },
          { label: "Marketplaces", value: "6" },
          { label: "Export Formats", value: "4" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-5">
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
