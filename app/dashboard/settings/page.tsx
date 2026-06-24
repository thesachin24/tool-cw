"use client";

import { Settings, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Settings className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold">Settings</h1>
        </div>
        <p className="text-muted-foreground">Configure API keys and preferences.</p>
      </div>

      <div className="space-y-5">
        {/* Theme */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-3">Appearance</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setTheme("light")}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                theme === "light" ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
              }`}
            >
              <Sun className="h-4 w-4" /> Light
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                theme === "dark" ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
              }`}
            >
              <Moon className="h-4 w-4" /> Dark
            </button>
          </div>
        </div>

        {/* API Keys */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <h2 className="text-sm font-semibold">API Keys</h2>
          <Input
            label="OpenRouter API Key"
            type="password"
            placeholder="sk-or-v1-..."
            hint="Required for AI listing generation. Get yours at openrouter.ai"
          />
          <Input
            label="Cloudinary Cloud Name"
            placeholder="your-cloud-name"
            hint="Optional. Required for cloud image uploads."
          />
          <Input
            label="Supabase URL"
            placeholder="https://xxxx.supabase.co"
            hint="Optional. Required for listing history sync."
          />
          <Input
            label="Supabase Anon Key"
            type="password"
            placeholder="eyJ..."
            hint="Optional. Public anon key from your Supabase project."
          />
          <p className="text-xs text-muted-foreground">
            API keys are stored in <code className="bg-muted px-1 py-0.5 rounded">.env.local</code>. Changes here are for reference only — update your env file to persist.
          </p>
          <Button onClick={() => toast.success("Settings saved (update .env.local to persist)")} className="w-full">
            Save Settings
          </Button>
        </div>

        {/* About */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-2">About</h2>
          <p className="text-sm text-muted-foreground">
            ListingAI uses OpenRouter free models for AI generation. No account required beyond an API key.
          </p>
          <div className="mt-3 flex gap-2 flex-wrap">
            {["meta-llama/llama-3.3-70b-instruct:free", "google/gemma-3-27b-it:free"].map((m) => (
              <span key={m} className="text-xs bg-muted px-2 py-1 rounded-full font-mono">{m}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
