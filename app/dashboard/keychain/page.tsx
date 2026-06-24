"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { Download, RefreshCw, Tag, Plus, Minus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

// ─── Presets ──────────────────────────────────────────────────────────────────

const BORDER_COLORS = [
  { name: "Blue",    value: "#1d4ed8" },
  { name: "Black",   value: "#111111" },
  { name: "Green",   value: "#16a34a" },
  { name: "Red",     value: "#dc2626" },
  { name: "Orange",  value: "#ea580c" },
  { name: "Purple",  value: "#7c3aed" },
  { name: "Teal",    value: "#0f766e" },
  { name: "Maroon",  value: "#881337" },
  { name: "Navy",    value: "#1e3a8a" },
  { name: "Brown",   value: "#78350f" },
  { name: "Pink",    value: "#db2777" },
  { name: "Slate",   value: "#334155" },
];

const BG_OPTIONS = [
  { name: "White",   value: "#ffffff" },
  { name: "Cream",   value: "#fffbeb" },
  { name: "Off-White", value: "#f8fafc" },
  { name: "Black",   value: "#0f172a" },
  { name: "Gray",    value: "#f1f5f9" },
];

const TEXT_COLOR_PRESETS = [
  { name: "Match border", value: "match" },
  { name: "Black",        value: "#111111" },
  { name: "White",        value: "#ffffff" },
  { name: "Blue",         value: "#1d4ed8" },
  { name: "Red",          value: "#dc2626" },
  { name: "Green",        value: "#16a34a" },
  { name: "Orange",       value: "#ea580c" },
  { name: "Purple",       value: "#7c3aed" },
];

const TEMPLATES = [
  { line1: "Good Vibes Only",   line2: "",                    border: "#ea580c", text1: "match",   text2: "#333" },
  { line1: "Chai Break",        line2: "Brain Recharge",      border: "#1d4ed8", text1: "match",   text2: "#111" },
  { line1: "Work Mode On",      line2: "Bak Bak Mode Off",    border: "#ea580c", text1: "match",   text2: "#111" },
  { line1: "Trust The Process", line2: "",                    border: "#111111", text1: "match",   text2: "#333" },
  { line1: "जय श्री कृष्ण",   line2: "",                    border: "#1d4ed8", text1: "match",   text2: "#333" },
  { line1: "हर हर महादेव",     line2: "",                    border: "#881337", text1: "match",   text2: "#333" },
  { line1: "Deadline Aayi",     line2: "Toh Neend Udaayi",   border: "#dc2626", text1: "match",   text2: "#111" },
  { line1: "Kaam Se Kaam",      line2: "Naam Se Kaam",        border: "#111111", text1: "match",   text2: "#111" },
  { line1: "Be Kind Always",    line2: "",                    border: "#7c3aed", text1: "match",   text2: "#333" },
  { line1: "Sab Moh Maya Hai",  line2: "",                    border: "#16a34a", text1: "match",   text2: "#333" },
];

// ─── Canvas Constants ─────────────────────────────────────────────────────────

const CW = 900;   // canvas export width
const CH = 300;   // canvas export height

// ─── Drawing Helpers ──────────────────────────────────────────────────────────

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawMetalRing(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // Main ring body
  const grad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
  grad.addColorStop(0,   "#a0a0a0");
  grad.addColorStop(0.3, "#d8d8d8");
  grad.addColorStop(0.5, "#f0f0f0");
  grad.addColorStop(0.7, "#c0c0c0");
  grad.addColorStop(1,   "#909090");

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = grad;
  ctx.lineWidth = 10;
  ctx.stroke();

  // Highlight arc
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, Math.PI * 1.1, Math.PI * 1.6);
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 4;
  ctx.stroke();
}

function drawChainLinks(
  ctx: CanvasRenderingContext2D,
  x1: number, x2: number, cy: number
) {
  const linkGap = 10;
  const linkW  = 9;
  const linkH  = 15;
  let x = x1;
  let toggle = false;
  while (x + linkW < x2 - 4) {
    ctx.beginPath();
    if (toggle) {
      ctx.ellipse(x + linkW / 2, cy, linkW / 2, linkH / 2, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(x + linkW / 2, cy, linkH / 2, linkW / 2, 0, 0, Math.PI * 2);
    }
    const g = ctx.createLinearGradient(x, cy - linkH / 2, x, cy + linkH / 2);
    g.addColorStop(0, "#c0c0c0");
    g.addColorStop(0.5, "#ebebeb");
    g.addColorStop(1, "#a0a0a0");
    ctx.strokeStyle = g;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    x += linkW + linkGap;
    toggle = !toggle;
  }
}

// ─── Main Draw Function ───────────────────────────────────────────────────────

interface DrawConfig {
  line1: string;
  line2: string;
  borderColor: string;
  bgColor: string;
  text1Color: string;   // "match" or hex
  text2Color: string;
  borderW: number;
  radius: number;
  showRing: boolean;
  innerLine: boolean;
  size1: number;
  size2: number;
}

function drawKeychain(canvas: HTMLCanvasElement, cfg: DrawConfig) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const t1 = cfg.text1Color === "match" ? cfg.borderColor : cfg.text1Color;

  const RING_R   = 42;
  const HOLE_R   = 10;
  const PAD_LEFT = cfg.showRing ? RING_R * 2 + 28 : 24;

  const tagX = PAD_LEFT;
  const tagY = 22;
  const tagW = W - tagX - 24;
  const tagH = H - tagY * 2;
  const tagCX = tagX + tagW / 2;
  const tagCY = tagY + tagH / 2;

  // ── Ring & chain ──
  if (cfg.showRing) {
    const ringX = RING_R + 12;
    const ringY = H / 2;

    ctx.shadowColor = "rgba(0,0,0,0.18)";
    ctx.shadowBlur  = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    drawMetalRing(ctx, ringX, ringY, RING_R);
    ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;

    drawChainLinks(ctx, ringX + RING_R - 4, tagX - 2, ringY);

    // Tag hole
    ctx.beginPath();
    ctx.arc(tagX + HOLE_R + 4, tagCY, HOLE_R, 0, Math.PI * 2);
    const holeGrad = ctx.createRadialGradient(
      tagX + HOLE_R, tagCY - 2, 2,
      tagX + HOLE_R + 4, tagCY, HOLE_R
    );
    holeGrad.addColorStop(0, "#c8c8c8");
    holeGrad.addColorStop(1, "#888");
    ctx.fillStyle = holeGrad;
    ctx.fill();
    ctx.strokeStyle = "#777";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // ── Tag shadow ──
  ctx.shadowColor   = "rgba(0,0,0,0.14)";
  ctx.shadowBlur    = 18;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 4;

  // ── Outer border fill ──
  ctx.fillStyle = cfg.borderColor;
  roundedRect(ctx, tagX, tagY, tagW, tagH, cfg.radius);
  ctx.fill();

  ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;

  // ── Inner background ──
  const bw = cfg.borderW;
  ctx.fillStyle = cfg.bgColor;
  roundedRect(ctx, tagX + bw, tagY + bw, tagW - bw * 2, tagH - bw * 2, Math.max(cfg.radius - bw + 2, 4));
  ctx.fill();

  // ── Inner border line ──
  if (cfg.innerLine) {
    const il = bw + 6;
    ctx.strokeStyle = cfg.borderColor;
    ctx.lineWidth   = 2.5;
    roundedRect(ctx, tagX + il, tagY + il, tagW - il * 2, tagH - il * 2, Math.max(cfg.radius - il + 2, 2));
    ctx.stroke();
  }

  // ── Text ──
  const holeOffset = cfg.showRing ? HOLE_R * 2 + 10 : 0;
  const textX  = tagCX + holeOffset / 2;
  const maxW   = tagW - bw * 2 - 20 - holeOffset;

  ctx.textAlign    = "center";
  ctx.textBaseline = "middle";

  if (cfg.line2.trim()) {
    const gap    = Math.max(cfg.size1 * 0.18, 8);
    const totalH = cfg.size1 + cfg.size2 + gap;
    const y1     = tagCY - totalH / 2 + cfg.size1 / 2;
    const y2     = tagCY + totalH / 2 - cfg.size2 / 2;

    ctx.fillStyle = t1;
    ctx.font      = `900 ${cfg.size1}px Arial, sans-serif`;
    ctx.fillText(cfg.line1 || "Line 1", textX, y1, maxW);

    ctx.fillStyle = cfg.text2Color;
    ctx.font      = `900 ${cfg.size2}px Arial, sans-serif`;
    ctx.fillText(cfg.line2, textX, y2, maxW);
  } else {
    ctx.fillStyle = t1;
    ctx.font      = `900 ${cfg.size1}px Arial, sans-serif`;
    ctx.fillText(cfg.line1 || "Your Text Here", textX, tagCY, maxW);
  }
}

// ─── Default State ────────────────────────────────────────────────────────────

const defaults = {
  line1: "Good Vibes Only",
  line2: "",
  borderColor: "#ea580c",
  bgColor: "#ffffff",
  text1Color: "match",
  text2Color: "#111111",
  borderW: 18,
  radius: 28,
  showRing: true,
  innerLine: true,
  size1: 54,
  size2: 44,
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function KeychainMakerPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [cfg, setCfg] = useState<DrawConfig>(defaults);

  const update = (patch: Partial<DrawConfig>) =>
    setCfg((prev) => ({ ...prev, ...patch }));

  const redraw = useCallback(() => {
    if (canvasRef.current) drawKeychain(canvasRef.current, cfg);
  }, [cfg]);

  useEffect(() => { redraw(); }, [redraw]);

  const applyTemplate = (t: (typeof TEMPLATES)[number]) => {
    setCfg((prev) => ({
      ...prev,
      line1: t.line1,
      line2: t.line2,
      borderColor: t.border,
      text1Color: t.text1,
      text2Color: t.text2,
    }));
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    const name = (cfg.line1 || "keychain").toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "");
    a.download = `${name}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    toast.success("Image downloaded!");
  };

  return (
    <div className="p-5 lg:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-7">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Tag className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold">Keychain Tag Maker</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Design printable keychain tags — no AI, instant results.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCfg(defaults)}
          className="gap-1.5 shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px,1fr] gap-8">
        {/* ── Controls panel ── */}
        <div className="space-y-5 overflow-y-auto max-h-[calc(100vh-160px)] pr-1 scrollbar-none">

          {/* Templates */}
          <Section title="Quick Templates">
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES.map((t, i) => (
                <button
                  key={i}
                  onClick={() => applyTemplate(t)}
                  className="text-left rounded-lg border border-border px-3 py-2.5 hover:border-primary/40 hover:bg-accent/30 transition-all text-xs"
                >
                  <div className="font-semibold truncate" style={{ color: t.border }}>{t.line1}</div>
                  {t.line2 && <div className="text-muted-foreground truncate mt-0.5">{t.line2}</div>}
                </button>
              ))}
            </div>
          </Section>

          {/* Text */}
          <Section title="Text">
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Line 1</label>
                <input
                  type="text"
                  value={cfg.line1}
                  onChange={(e) => update({ line1: e.target.value })}
                  placeholder="Main text..."
                  maxLength={30}
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <div className="text-[10px] text-muted-foreground mt-0.5 text-right">{cfg.line1.length}/30</div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Line 2 <span className="text-muted-foreground/60">(optional)</span>
                </label>
                <input
                  type="text"
                  value={cfg.line2}
                  onChange={(e) => update({ line2: e.target.value })}
                  placeholder="Subtitle..."
                  maxLength={30}
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Stepper
                  label="Line 1 Size"
                  value={cfg.size1}
                  min={28} max={80} step={2}
                  onChange={(v) => update({ size1: v })}
                />
                <Stepper
                  label="Line 2 Size"
                  value={cfg.size2}
                  min={22} max={70} step={2}
                  onChange={(v) => update({ size2: v })}
                />
              </div>
            </div>
          </Section>

          {/* Border Color */}
          <Section title="Border Color">
            <div className="grid grid-cols-6 gap-2">
              {BORDER_COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => update({ borderColor: c.value })}
                  title={c.name}
                  className={cn(
                    "h-9 w-full rounded-lg border-2 transition-all",
                    cfg.borderColor === c.value
                      ? "border-foreground scale-110 shadow-md"
                      : "border-transparent hover:scale-105"
                  )}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <label className="text-xs text-muted-foreground">Custom:</label>
              <input
                type="color"
                value={cfg.borderColor}
                onChange={(e) => update({ borderColor: e.target.value })}
                className="h-7 w-14 rounded cursor-pointer border border-input"
              />
              <span className="text-xs font-mono text-muted-foreground">{cfg.borderColor}</span>
            </div>
          </Section>

          {/* Background */}
          <Section title="Background Color">
            <div className="flex flex-wrap gap-2">
              {BG_OPTIONS.map((b) => (
                <button
                  key={b.value}
                  onClick={() => update({ bgColor: b.value })}
                  title={b.name}
                  className={cn(
                    "h-9 w-16 rounded-lg border-2 text-xs font-medium transition-all",
                    cfg.bgColor === b.value
                      ? "border-foreground scale-110 shadow-md"
                      : "border-border hover:scale-105"
                  )}
                  style={{
                    backgroundColor: b.value,
                    color: b.value === "#0f172a" ? "#fff" : "#333",
                  }}
                >
                  {b.name}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <label className="text-xs text-muted-foreground">Custom:</label>
              <input
                type="color"
                value={cfg.bgColor}
                onChange={(e) => update({ bgColor: e.target.value })}
                className="h-7 w-14 rounded cursor-pointer border border-input"
              />
            </div>
          </Section>

          {/* Text Colors */}
          <Section title="Text Colors">
            <div className="space-y-2">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Line 1 color</label>
                <div className="flex flex-wrap gap-1.5">
                  {TEXT_COLOR_PRESETS.map((p) => (
                    <button
                      key={p.value}
                      onClick={() => update({ text1Color: p.value })}
                      title={p.name}
                      className={cn(
                        "h-7 px-2.5 rounded-full text-[10px] font-semibold border-2 transition-all",
                        cfg.text1Color === p.value
                          ? "border-foreground scale-105"
                          : "border-border hover:scale-105"
                      )}
                      style={{
                        backgroundColor: p.value === "match" ? cfg.borderColor : p.value,
                        color: ["#ffffff", "#fffbeb"].includes(p.value) ? "#333" : "#fff",
                      }}
                    >
                      {p.name === "Match border" ? "Match" : p.name}
                    </button>
                  ))}
                </div>
              </div>
              {cfg.line2 && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Line 2 color</label>
                  <div className="flex flex-wrap gap-1.5">
                    {TEXT_COLOR_PRESETS.filter((p) => p.value !== "match").map((p) => (
                      <button
                        key={p.value}
                        onClick={() => update({ text2Color: p.value })}
                        title={p.name}
                        className={cn(
                          "h-7 px-2.5 rounded-full text-[10px] font-semibold border-2 transition-all",
                          cfg.text2Color === p.value
                            ? "border-foreground scale-105"
                            : "border-border hover:scale-105"
                        )}
                        style={{
                          backgroundColor: p.value,
                          color: ["#ffffff", "#fffbeb"].includes(p.value) ? "#333" : "#fff",
                        }}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Section>

          {/* Style */}
          <Section title="Style Options">
            <div className="space-y-3">
              <Stepper
                label="Border thickness"
                value={cfg.borderW}
                min={8} max={36} step={2}
                onChange={(v) => update({ borderW: v })}
              />
              <Stepper
                label="Corner radius"
                value={cfg.radius}
                min={6} max={60} step={2}
                onChange={(v) => update({ radius: v })}
              />
              <Toggle
                label="Show metal ring & chain"
                value={cfg.showRing}
                onChange={(v) => update({ showRing: v })}
              />
              <Toggle
                label="Inner border line"
                value={cfg.innerLine}
                onChange={(v) => update({ innerLine: v })}
              />
            </div>
          </Section>
        </div>

        {/* ── Preview + Download ── */}
        <div className="flex flex-col gap-5">
          <div className="rounded-xl border border-border bg-muted/20 p-4 flex items-center justify-center min-h-[180px]">
            <canvas
              ref={canvasRef}
              width={CW}
              height={CH}
              className="w-full rounded-lg shadow-md"
              style={{ maxWidth: 680, imageRendering: "crisp-edges" }}
            />
          </div>

          {/* Live text preview inside tag feel */}
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground mb-3 font-medium uppercase tracking-wide">Canvas export info</p>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="bg-muted/40 rounded-lg p-2.5">
                <p className="text-muted-foreground">Size</p>
                <p className="font-semibold mt-0.5">900 × 300 px</p>
              </div>
              <div className="bg-muted/40 rounded-lg p-2.5">
                <p className="text-muted-foreground">Format</p>
                <p className="font-semibold mt-0.5">PNG (lossless)</p>
              </div>
              <div className="bg-muted/40 rounded-lg p-2.5">
                <p className="text-muted-foreground">Background</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="h-3 w-3 rounded-full border border-border inline-block" style={{ backgroundColor: cfg.bgColor }} />
                  <span className="font-semibold">{cfg.bgColor}</span>
                </div>
              </div>
            </div>
          </div>

          <Button
            onClick={handleDownload}
            size="lg"
            variant="gradient"
            className="gap-2 h-12 text-base font-semibold"
          >
            <Download className="h-5 w-5" />
            Download PNG
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            High-resolution 900×300px PNG · Ready to print or share
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Small helper components ──────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</h3>
      {children}
    </div>
  );
}

function Stepper({
  label, value, min, max, step, onChange,
}: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs text-foreground">{label}</label>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(Math.max(min, value - step))}
          className="h-7 w-7 rounded-md border border-border flex items-center justify-center hover:bg-muted transition-colors"
        >
          <Minus className="h-3 w-3" />
        </button>
        <span className="w-8 text-center text-xs font-mono font-semibold">{value}</span>
        <button
          onClick={() => onChange(Math.min(max, value + step))}
          className="h-7 w-7 rounded-md border border-border flex items-center justify-center hover:bg-muted transition-colors"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

function Toggle({
  label, value, onChange,
}: {
  label: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-foreground">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={cn(
          "relative inline-flex h-5 w-9 items-center rounded-full transition-colors",
          value ? "bg-primary" : "bg-muted border border-border"
        )}
      >
        <span
          className={cn(
            "inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform",
            value ? "translate-x-4" : "translate-x-1"
          )}
        />
      </button>
    </div>
  );
}
