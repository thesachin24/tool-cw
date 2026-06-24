"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import {
  Undo2, Redo2, Trash2, Download, PenLine, Eraser,
  Minus, Plus, ChevronLeft, ChevronRight, Sparkles, RotateCcw,
  Maximize2, Minimize2, ImagePlus, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

// ─── Types ────────────────────────────────────────────────────────────────────
type Tool = "pencil" | "brush" | "marker" | "pen" | "eraser";

interface Point { x: number; y: number; pressure: number }
interface Stroke {
  points: Point[];
  color: string;
  size: number;
  opacity: number;
  tool: Tool;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const CW = 1200;
const CH = 800;

const COLORS = [
  // Blacks & grays
  "#000000", "#1c1c1e", "#3a3a3c", "#636366",
  "#aeaeb2", "#d1d1d6", "#e5e5ea", "#f2f2f7",
  // Blues & purples
  "#0071e3", "#5e5ce6", "#bf5af2", "#ff375f",
  // Warm
  "#ff9f0a", "#ffd60a", "#30d158", "#32ade6",
  // Pastels
  "#ffd6e7", "#d4e8ff", "#e8d4ff", "#d4ffd4",
  // Vivid
  "#ff3b30", "#ff9500", "#34c759", "#007aff",
];

const TOOLS: { id: Tool; label: string; emoji: string }[] = [
  { id: "pencil",  label: "Pencil",   emoji: "✏️" },
  { id: "pen",     label: "Pen",      emoji: "🖊️" },
  { id: "brush",   label: "Brush",    emoji: "🖌️" },
  { id: "marker",  label: "Marker",   emoji: "🖍️" },
  { id: "eraser",  label: "Eraser",   emoji: "🧹" },
];

const TEMPLATES = [
  { id: "dotgrid",   emoji: "⬜", label: "Blank",            group: "general" },
  { id: "profile",   emoji: "👤", label: "Customer Profile", group: "general" },
  { id: "thankyou",  emoji: "💝", label: "Thank You",        group: "general" },
  { id: "review",    emoji: "⭐", label: "Star Review",      group: "general" },
  { id: "order",     emoji: "📦", label: "Custom Order",     group: "general" },
  { id: "gift",      emoji: "🎁", label: "Gift Note",        group: "general" },
  // ── Girly templates ──────────────────────────────────────
  { id: "blossom",   emoji: "🌸", label: "Blossom",          group: "girly" },
  { id: "dreamy",    emoji: "🌙", label: "Dreamy Star",      group: "girly" },
  { id: "kawaii",    emoji: "🎀", label: "Kawaii",           group: "girly" },
  { id: "princess",  emoji: "👑", label: "Princess",         group: "girly" },
  { id: "rainbow",   emoji: "🌈", label: "Rainbow Diary",    group: "girly" },
  { id: "fairy",     emoji: "🦋", label: "Fairy Dust",       group: "girly" },
];

// ─── Photo Template type ──────────────────────────────────────────────────────
interface PhotoTemplate { id: string; label: string; dataUrl: string }

// ─── Template drawing ─────────────────────────────────────────────────────────

function drawTemplate(canvas: HTMLCanvasElement, id: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Helper: rounded rect
  const rrect = (x: number, y: number, w: number, h: number, r: number | number[]) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r as number);
  };

  // Helper: decorative flower
  const flower = (cx: number, cy: number, r: number, color: string, petals = 6) => {
    for (let i = 0; i < petals; i++) {
      const angle = (i / petals) * Math.PI * 2;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      ctx.beginPath();
      ctx.arc(px, py, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };

  // Helper: star
  const star = (cx: number, cy: number, r: number, color: string) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a1 = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const a2 = ((i * 4 + 2) * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(cx + r * Math.cos(a1), cy + r * Math.sin(a1));
      else ctx.lineTo(cx + r * Math.cos(a1), cy + r * Math.sin(a1));
      ctx.lineTo(cx + r * 0.4 * Math.cos(a2), cy + r * 0.4 * Math.sin(a2));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Helper: text line
  const line = (y: number, x1 = 100, x2 = W - 100, color = "rgba(0,0,0,0.12)", width = 1.5) => {
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };

  if (id === "dotgrid") {
    // ── Blank dot grid ─────────────────────────────────────────────
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(0,0,0,0.1)";
    const gap = 28;
    for (let x = gap; x < W; x += gap)
      for (let y = gap; y < H; y += gap) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    // Subtle border
    ctx.strokeStyle = "rgba(0,0,0,0.06)";
    ctx.lineWidth = 2;
    rrect(8, 8, W - 16, H - 16, 20);
    ctx.stroke();

  } else if (id === "profile") {
    // ── Customer Profile Card ──────────────────────────────────────
    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#f0f9ff");
    bg.addColorStop(1, "#e0f2fe");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Header band
    const hdr = ctx.createLinearGradient(0, 0, W, 100);
    hdr.addColorStop(0, "#0071e3");
    hdr.addColorStop(1, "#5e5ce6");
    ctx.fillStyle = hdr;
    rrect(0, 0, W, 120, [0, 0, 40, 40]);
    ctx.fill();

    // Decorative circles in header
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(W - 60, -20, 100, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W - 20, 80, 60, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    // Header title
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("⭐ Customer Profile", 48, 72);

    // Avatar placeholder
    const avX = 90, avY = 170, avR = 62;
    ctx.save();
    ctx.beginPath();
    ctx.arc(avX, avY, avR, 0, Math.PI * 2);
    ctx.fillStyle = "#dbeafe";
    ctx.fill();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = "#93c5fd";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#93c5fd";
    ctx.font = "46px serif";
    ctx.textAlign = "center";
    ctx.fillText("👤", avX, avY + 16);
    ctx.textAlign = "left";
    ctx.font = "13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillStyle = "#93c5fd";
    ctx.fillText("Photo", avX - 18, avY + avR + 18);

    // Fields
    const fx = 200;
    const fields = [
      { label: "Full Name", y: 158, w: W - 260 },
      { label: "Email Address", y: 218, w: 420 },
      { label: "Phone", y: 218, w: 280, x: 640 },
      { label: "Company / Brand", y: 278, w: W - 260 },
      { label: "City / Location", y: 338, w: 380 },
    ];
    ctx.font = "13px -apple-system, BlinkMacSystemFont, sans-serif";
    for (const f of fields) {
      const lx = f.x ?? fx;
      ctx.fillStyle = "#3b82f6";
      ctx.fillText(f.label, lx, f.y - 8);
      ctx.beginPath();
      ctx.moveTo(lx, f.y);
      ctx.lineTo(lx + f.w, f.y);
      ctx.strokeStyle = "rgba(59,130,246,0.35)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Star rating
    ctx.fillStyle = "#374151";
    ctx.font = "14px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("Rating", fx, 390);
    for (let i = 0; i < 5; i++) star(fx + i * 38 + 16, 406, 14, "#ffd60a");

    // Notes section
    const ny = 460;
    const noteGrad = ctx.createLinearGradient(80, ny, 80, ny + 220);
    noteGrad.addColorStop(0, "rgba(255,255,255,0.8)");
    noteGrad.addColorStop(1, "rgba(255,255,255,0.4)");
    ctx.fillStyle = noteGrad;
    rrect(80, ny, W - 160, 220, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(59,130,246,0.2)";
    ctx.lineWidth = 1;
    rrect(80, ny, W - 160, 220, 16);
    ctx.stroke();
    ctx.fillStyle = "#3b82f6";
    ctx.font = "13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("Notes & Observations", 100, ny + 26);
    for (let i = 0; i < 4; i++) line(ny + 58 + i * 44, 100, W - 100, "rgba(59,130,246,0.2)");

    // Corner flowers
    flower(38, H - 38, 18, "rgba(147,197,253,0.5)");
    flower(W - 38, H - 38, 18, "rgba(147,197,253,0.5)");

  } else if (id === "thankyou") {
    // ── Thank You Card ─────────────────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#fff7ed");
    bg.addColorStop(0.5, "#fef3c7");
    bg.addColorStop(1, "#ffe4e6");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Decorative border
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = "rgba(251,146,60,0.35)";
    ctx.lineWidth = 2;
    rrect(20, 20, W - 40, H - 40, 28);
    ctx.stroke();
    ctx.restore();

    // Corner flowers
    const flowerColors = ["rgba(251,146,60,0.4)", "rgba(244,114,182,0.4)", "rgba(167,243,208,0.4)"];
    flower(50, 50, 28, flowerColors[0]);
    flower(W - 50, 50, 28, flowerColors[1]);
    flower(50, H - 50, 28, flowerColors[1]);
    flower(W - 50, H - 50, 28, flowerColors[2]);
    flower(W / 2, 55, 22, "rgba(253,186,116,0.5)");

    // Main title
    ctx.save();
    ctx.font = "bold 78px Georgia, serif";
    ctx.textAlign = "center";
    const tg = ctx.createLinearGradient(W / 2 - 200, 0, W / 2 + 200, 0);
    tg.addColorStop(0, "#ea580c");
    tg.addColorStop(0.5, "#e11d48");
    tg.addColorStop(1, "#c026d3");
    ctx.fillStyle = tg;
    ctx.fillText("Thank You!", W / 2, 175);
    ctx.restore();

    // Subtitle
    ctx.fillStyle = "#92400e";
    ctx.font = "italic 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("We appreciate your business 🌸", W / 2, 218);
    ctx.textAlign = "left";

    // Message card
    const mc = ctx.createLinearGradient(0, 270, 0, 630);
    mc.addColorStop(0, "rgba(255,255,255,0.85)");
    mc.addColorStop(1, "rgba(255,255,255,0.6)");
    ctx.fillStyle = mc;
    rrect(100, 265, W - 200, 340, 20);
    ctx.fill();
    ctx.strokeStyle = "rgba(251,146,60,0.2)";
    ctx.lineWidth = 1.5;
    rrect(100, 265, W - 200, 340, 20);
    ctx.stroke();

    ctx.fillStyle = "#fb923c";
    ctx.font = "14px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("Your Message ✍️", 130, 296);
    for (let i = 0; i < 5; i++) line(330 + i * 46, 130, W - 130, "rgba(251,146,60,0.25)");

    // Signature line
    ctx.fillStyle = "#92400e";
    ctx.font = "15px Georgia, serif";
    ctx.fillText("With love,", 130, 650);
    line(672, 130, 380, "rgba(234,88,12,0.5)", 1.5);

    // Decorative hearts
    const heartPos = [{ x: W - 130, y: 660 }, { x: W - 90, y: 640 }, { x: W - 150, y: 640 }];
    ctx.font = "22px serif";
    ctx.textAlign = "center";
    for (const h of heartPos) ctx.fillText("💕", h.x, h.y);
    ctx.textAlign = "left";

  } else if (id === "review") {
    // ── Star Review Card ───────────────────────────────────────────
    ctx.fillStyle = "#fffbeb";
    ctx.fillRect(0, 0, W, H);

    // Header
    const hg = ctx.createLinearGradient(0, 0, W, 0);
    hg.addColorStop(0, "#92400e");
    hg.addColorStop(1, "#b45309");
    ctx.fillStyle = hg;
    rrect(0, 0, W, 110, [0, 0, 40, 40]);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Customer Review", W / 2, 58);
    ctx.textAlign = "left";

    // Stars in header
    for (let i = 0; i < 5; i++) star(W / 2 - 120 + i * 60, 90, 16, "#ffd60a");

    // Star selector section
    ctx.fillStyle = "#fef3c7";
    rrect(80, 130, W - 160, 90, 16);
    ctx.fill();
    ctx.fillStyle = "#92400e";
    ctx.font = "15px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("How would you rate us?", 110, 160);
    for (let i = 0; i < 5; i++) {
      star(110 + i * 48, 195, 18, i < 4 ? "#ffd60a" : "#d1d5db");
    }
    ctx.font = "12px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillStyle = "#9ca3af";
    ctx.fillText("← Draw your rating", 380, 195);

    // Review text area
    const ra = ctx.createLinearGradient(0, 245, 0, 530);
    ra.addColorStop(0, "rgba(255,255,255,0.95)");
    ra.addColorStop(1, "rgba(255,251,235,0.8)");
    ctx.fillStyle = ra;
    rrect(80, 245, W - 160, 285, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(245,158,11,0.3)";
    ctx.lineWidth = 1.5;
    rrect(80, 245, W - 160, 285, 16);
    ctx.stroke();

    ctx.fillStyle = "#b45309";
    ctx.font = "14px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("Share your experience ✨", 110, 276);
    for (let i = 0; i < 5; i++) line(313 + i * 44, 110, W - 110, "rgba(245,158,11,0.2)");

    // Info fields at bottom
    const infoFields = [
      { label: "Customer Name", x: 80, y: 590, w: 350 },
      { label: "Product / Service", x: 80, y: 660, w: 450 },
      { label: "Date", x: 560, y: 590, w: 200 },
      { label: "Order #", x: 560, y: 660, w: 200 },
      { label: "Would Recommend?", x: 800, y: 590, w: 300 },
    ];
    ctx.font = "13px -apple-system, BlinkMacSystemFont, sans-serif";
    for (const f of infoFields) {
      ctx.fillStyle = "#b45309";
      ctx.fillText(f.label, f.x, f.y);
      ctx.beginPath();
      ctx.moveTo(f.x, f.y + 22);
      ctx.lineTo(f.x + f.w, f.y + 22);
      ctx.strokeStyle = "rgba(180,83,9,0.3)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Corner decoration
    flower(30, 30, 16, "rgba(253,186,116,0.4)");
    flower(W - 30, H - 30, 16, "rgba(253,186,116,0.4)");

  } else if (id === "order") {
    // ── Custom Order Note ──────────────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#faf5ff");
    bg.addColorStop(1, "#ede9fe");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Header
    const hdr2 = ctx.createLinearGradient(0, 0, W, 110);
    hdr2.addColorStop(0, "#7c3aed");
    hdr2.addColorStop(1, "#a855f7");
    ctx.fillStyle = hdr2;
    rrect(0, 0, W, 110, [0, 0, 40, 40]);
    ctx.fill();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(W - 40, -30, 120, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("📦  Custom Order Note", 48, 68);

    // Two column fields at top
    const topFields = [
      { label: "Order ID",   x: 80,  y: 168, w: 260 },
      { label: "Date",       x: 380, y: 168, w: 220 },
      { label: "Customer",   x: 640, y: 168, w: 360 },
      { label: "Contact",    x: 80,  y: 238, w: 260 },
      { label: "Deadline",   x: 380, y: 238, w: 220 },
      { label: "Designer",   x: 640, y: 238, w: 360 },
    ];
    ctx.font = "13px -apple-system, BlinkMacSystemFont, sans-serif";
    for (const f of topFields) {
      ctx.fillStyle = "#7c3aed";
      ctx.fillText(f.label, f.x, f.y);
      ctx.beginPath();
      ctx.moveTo(f.x, f.y + 22);
      ctx.lineTo(f.x + f.w, f.y + 22);
      ctx.strokeStyle = "rgba(124,58,237,0.3)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Checklist section
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    rrect(80, 285, W - 160, 290, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(124,58,237,0.2)";
    ctx.lineWidth = 1;
    rrect(80, 285, W - 160, 290, 16);
    ctx.stroke();

    ctx.fillStyle = "#7c3aed";
    ctx.font = "bold 15px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("Order Items", 110, 314);

    for (let i = 0; i < 5; i++) {
      const cy2 = 350 + i * 46;
      rrect(110, cy2 - 14, 20, 20, 5);
      ctx.strokeStyle = "rgba(124,58,237,0.4)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(148, cy2 + 3);
      ctx.lineTo(148 + 800, cy2 + 3);
      ctx.strokeStyle = "rgba(124,58,237,0.15)";
      ctx.lineWidth = 1;
      ctx.stroke();
      // Qty box
      rrect(W - 200, cy2 - 14, 80, 20, 5);
      ctx.strokeStyle = "rgba(124,58,237,0.3)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "#a78bfa";
      ctx.font = "11px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("Qty", W - 200 + 26, cy2 + 2);
    }

    // Total + Notes
    const bottom = 610;
    ctx.fillStyle = "#7c3aed";
    ctx.font = "bold 15px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("Total Amount", 80, bottom);
    line(bottom + 22, 80, 300, "rgba(124,58,237,0.5)", 2);

    ctx.fillText("Special Instructions", 380, bottom);
    line(bottom + 22, 380, W - 80, "rgba(124,58,237,0.3)", 1.5);
    line(bottom + 60, 380, W - 80, "rgba(124,58,237,0.15)", 1);
    line(bottom + 98, 380, W - 80, "rgba(124,58,237,0.15)", 1);

    ctx.fillStyle = "#a78bfa";
    ctx.font = "13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("₹ / $", 80, bottom + 54);
    line(bottom + 60, 80, 300, "rgba(124,58,237,0.3)", 1);

    flower(W - 48, H - 48, 20, "rgba(196,181,253,0.5)");

  } else if (id === "gift") {
    // ── Gift Message ───────────────────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#fdf2f8");
    bg.addColorStop(0.5, "#fce7f3");
    bg.addColorStop(1, "#ede9fe");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Top ribbon
    const ribbon = ctx.createLinearGradient(0, 0, W, 90);
    ribbon.addColorStop(0, "#ec4899");
    ribbon.addColorStop(0.5, "#a855f7");
    ribbon.addColorStop(1, "#ec4899");
    ctx.fillStyle = ribbon;
    ctx.fillRect(0, 0, W, 90);
    // Vertical ribbon stripe
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(W / 2 - 22, 0, 44, 90);
    // Bow loops
    const bowY = 90;
    const bowX = W / 2;
    ctx.fillStyle = "#f472b6";
    ctx.beginPath();
    ctx.ellipse(bowX - 50, bowY - 10, 55, 38, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bowX + 50, bowY - 10, 55, 38, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ec4899";
    ctx.beginPath();
    ctx.arc(bowX, bowY, 22, 0, Math.PI * 2);
    ctx.fill();

    // Gift text header
    ctx.fillStyle = "#fff";
    ctx.font = "bold 28px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨  With Love  💝", W / 2, 56);
    ctx.textAlign = "left";

    // To/From fields
    const fieldRows = [
      { label: "🎁  To :", x: 80, y: 186, w: 460 },
      { label: "💌  From :", x: 80, y: 246, w: 460 },
      { label: "📅  Date :", x: 600, y: 186, w: 260 },
      { label: "🎀  Occasion :", x: 600, y: 246, w: 380 },
    ];
    ctx.font = "15px -apple-system, BlinkMacSystemFont, sans-serif";
    for (const f of fieldRows) {
      ctx.fillStyle = "#be185d";
      ctx.fillText(f.label, f.x, f.y);
      ctx.beginPath();
      ctx.moveTo(f.x + 100, f.y + 8);
      ctx.lineTo(f.x + f.w, f.y + 8);
      ctx.strokeStyle = "rgba(236,72,153,0.35)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Message area
    const mag = ctx.createLinearGradient(0, 280, 0, 590);
    mag.addColorStop(0, "rgba(255,255,255,0.9)");
    mag.addColorStop(1, "rgba(253,242,248,0.7)");
    ctx.fillStyle = mag;
    rrect(80, 280, W - 160, 300, 20);
    ctx.fill();
    ctx.strokeStyle = "rgba(236,72,153,0.2)";
    ctx.lineWidth = 1.5;
    rrect(80, 280, W - 160, 300, 20);
    ctx.stroke();

    ctx.fillStyle = "#be185d";
    ctx.font = "14px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("Your heartfelt message 💕", 108, 312);
    for (let i = 0; i < 5; i++) line(350 + i * 46, 108, W - 108, "rgba(236,72,153,0.2)");

    // Signature
    ctx.fillStyle = "#db2777";
    ctx.font = "italic 18px Georgia, serif";
    ctx.fillText("Signed with love,", 108, 626);
    line(646, 108, 380, "rgba(236,72,153,0.5)", 1.5);
    ctx.font = "22px serif";
    ctx.fillText("🌸🌷🌺", W - 220, 646);

    // Corner flowers
    flower(36, H - 36, 22, "rgba(244,114,182,0.4)");
    flower(W - 36, H - 36, 22, "rgba(167,243,208,0.4)");
    flower(36, 36, 14, "rgba(255,255,255,0.3)");
    flower(W - 36, 36, 14, "rgba(255,255,255,0.3)");

  // ═══════════════════════════════════════════════════════════════
  // ── GIRLY TEMPLATES ────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════════

  } else if (id === "blossom") {
    // ── 🌸 Blossom ─────────────────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#fff0f8"); bg.addColorStop(0.5, "#ffe8f4"); bg.addColorStop(1, "#ffd6e8");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Scattered sakura petals (5-petal)
    const petals: [number, number, number, string][] = [
      [55, 60, 26, "rgba(255,182,213,0.55)"], [W-55, 60, 22, "rgba(255,160,200,0.5)"],
      [55, H-60, 24, "rgba(255,182,213,0.5)"], [W-55, H-60, 26, "rgba(255,160,200,0.55)"],
      [W/2, 44, 18, "rgba(255,200,220,0.45)"], [130, H-48, 16, "rgba(255,182,213,0.4)"],
      [W-130, 70, 14, "rgba(255,182,213,0.4)"], [W-160, H-52, 18, "rgba(255,160,200,0.45)"],
    ];
    petals.forEach(([px, py, pr, pc]) => flower(px, py, pr, pc, 5));

    // Dashed romantic border
    ctx.save(); ctx.setLineDash([10, 7]);
    ctx.strokeStyle = "rgba(255,105,180,0.3)"; ctx.lineWidth = 2;
    rrect(18, 18, W-36, H-36, 32); ctx.stroke(); ctx.restore();

    // Header banner
    const hb = ctx.createLinearGradient(0, 0, W, 100);
    hb.addColorStop(0, "#ff80b5"); hb.addColorStop(1, "#ff4d94");
    ctx.fillStyle = hb; rrect(0, 0, W, 108, [0,0,50,50]); ctx.fill();
    ctx.globalAlpha = 0.18; ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(W-50, -20, 110, 0, Math.PI*2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff"; ctx.font = "bold 36px Georgia, serif";
    ctx.textAlign = "center"; ctx.fillText("🌸  About Me  🌸", W/2, 68); ctx.textAlign = "left";

    // Helper: cute section card
    const card = (y: number, h2: number, col: string) => {
      ctx.fillStyle = col; rrect(70, y, W-140, h2, 18); ctx.fill();
      ctx.strokeStyle = "rgba(255,105,180,0.18)"; ctx.lineWidth = 1.5;
      rrect(70, y, W-140, h2, 18); ctx.stroke();
    };

    // Heart helper
    const heart = (hx: number, hy: number, hs: number, hc: string) => {
      ctx.save(); ctx.fillStyle = hc; ctx.translate(hx, hy);
      ctx.beginPath();
      ctx.moveTo(0, hs*0.35);
      ctx.bezierCurveTo(-hs*1.1, -hs*0.1, -hs*1.1, -hs, 0, -hs*0.5);
      ctx.bezierCurveTo(hs*1.1, -hs, hs*1.1, -hs*0.1, 0, hs*0.35);
      ctx.closePath(); ctx.fill(); ctx.restore();
    };

    // ── Name ────────────────────────────────────────────────────
    card(130, 100, "rgba(255,255,255,0.82)");
    ctx.fillStyle = "#ff4d94"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("✨  Name", 100, 160);
    heart(520, 178, 10, "rgba(255,105,180,0.5)"); heart(560, 174, 8, "rgba(255,150,200,0.4)");
    ctx.beginPath(); ctx.moveTo(100, 198); ctx.lineTo(W-140, 198);
    ctx.strokeStyle = "rgba(255,105,180,0.4)"; ctx.lineWidth = 1.5; ctx.stroke();

    // ── Favorite Colors ─────────────────────────────────────────
    card(248, 130, "rgba(255,255,255,0.82)");
    ctx.fillStyle = "#ff4d94"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("🎨  Color Loves", 100, 278);
    // 8 empty circles to color in
    const circleColors = ["rgba(255,182,213,0.4)","rgba(200,162,255,0.4)","rgba(162,210,255,0.4)",
      "rgba(162,255,200,0.4)","rgba(255,220,162,0.4)","rgba(255,162,162,0.4)",
      "rgba(162,255,255,0.4)","rgba(255,255,162,0.4)"];
    for (let i = 0; i < 8; i++) {
      const cx2 = 108 + i * 118; const cy2 = 338;
      ctx.beginPath(); ctx.arc(cx2, cy2, 28, 0, Math.PI*2);
      ctx.fillStyle = circleColors[i]; ctx.fill();
      ctx.strokeStyle = "rgba(255,105,180,0.45)"; ctx.lineWidth = 2; ctx.stroke();
      // small heart inside
      heart(cx2, cy2+4, 9, "rgba(255,105,180,0.25)");
    }

    // ── Notes ──────────────────────────────────────────────────
    card(396, 280, "rgba(255,255,255,0.82)");
    ctx.fillStyle = "#ff4d94"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("💕  Notes & Vibes", 100, 426);
    for (let i = 0; i < 4; i++) {
      const ly = 468 + i * 50;
      heart(94, ly-4, 8, "rgba(255,105,180,0.35)");
      ctx.beginPath(); ctx.moveTo(112, ly); ctx.lineTo(W-140, ly);
      ctx.strokeStyle = "rgba(255,105,180,0.2)"; ctx.lineWidth = 1.2; ctx.stroke();
    }

    // Bottom sparkle row
    ctx.font = "18px serif"; ctx.textAlign = "center";
    ["💗","✨","🌸","💫","🌸","✨","💗"].forEach((e, i) => ctx.fillText(e, 100 + i*160, H-30));
    ctx.textAlign = "left";

  } else if (id === "dreamy") {
    // ── 🌙 Dreamy Star ─────────────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#f5f0ff"); bg.addColorStop(0.6, "#ece3ff"); bg.addColorStop(1, "#ddd0ff");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Scattered stars
    const starPos: [number, number, number, string][] = [
      [80,80,14,"rgba(196,148,255,0.55)"],[W-80,80,12,"rgba(180,130,255,0.5)"],
      [W/2-160,50,10,"rgba(210,170,255,0.5)"],[W/2+140,55,9,"rgba(196,148,255,0.4)"],
      [60,H-70,11,"rgba(196,148,255,0.45)"],[W-70,H-80,13,"rgba(180,130,255,0.5)"],
      [200,H-55,8,"rgba(210,170,255,0.4)"],[W-200,H-55,8,"rgba(196,148,255,0.4)"],
    ];
    starPos.forEach(([sx,sy,sr,sc]) => star(sx,sy,sr,sc));

    // Moon shape
    ctx.save(); ctx.fillStyle = "rgba(255,220,100,0.35)";
    ctx.beginPath(); ctx.arc(W-90, 60, 50, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "rgba(236,216,255,0.9)";
    ctx.beginPath(); ctx.arc(W-68, 52, 44, 0, Math.PI*2); ctx.fill();
    ctx.restore();

    // Header
    const hg = ctx.createLinearGradient(0,0,W,0);
    hg.addColorStop(0,"#9b59e8"); hg.addColorStop(1,"#c084fc");
    ctx.fillStyle = hg; rrect(0,0,W,108,[0,0,50,50]); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 34px Georgia, serif";
    ctx.textAlign = "center"; ctx.fillText("🌙  Dream Notes  ✨", W/2, 67); ctx.textAlign = "left";

    const card = (y: number, h2: number) => {
      ctx.fillStyle = "rgba(255,255,255,0.78)"; rrect(70, y, W-140, h2, 18); ctx.fill();
      ctx.strokeStyle = "rgba(167,139,250,0.22)"; ctx.lineWidth = 1.5;
      rrect(70, y, W-140, h2, 18); ctx.stroke();
    };

    // Sparkle helper
    const sparkle = (sx: number, sy: number, sr: number, sc: string) => {
      ctx.save(); ctx.strokeStyle = sc; ctx.lineWidth = 1.5;
      for (let a = 0; a < 4; a++) {
        const ang = (a * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(ang)*sr*0.3, sy + Math.sin(ang)*sr*0.3);
        ctx.lineTo(sx + Math.cos(ang)*sr, sy + Math.sin(ang)*sr);
        ctx.stroke();
      }
      ctx.restore();
    };
    sparkle(130, 155, 14, "rgba(167,139,250,0.5)"); sparkle(W-130, 155, 12, "rgba(196,148,255,0.45)");

    // ── Name ──
    card(128, 100);
    ctx.fillStyle = "#7c3aed"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("🌟  Her Name", 100, 160);
    ctx.beginPath(); ctx.moveTo(100, 200); ctx.lineTo(W-140, 200);
    ctx.strokeStyle = "rgba(167,139,250,0.4)"; ctx.lineWidth = 1.5; ctx.stroke();

    // ── Color Loves ──
    card(245, 130);
    ctx.fillStyle = "#7c3aed"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("🎨  Color Loves", 100, 276);
    const dreamCols = ["rgba(220,180,255,0.5)","rgba(180,220,255,0.5)","rgba(255,180,220,0.5)",
      "rgba(180,255,200,0.5)","rgba(255,230,150,0.5)","rgba(150,200,255,0.5)",
      "rgba(255,180,180,0.5)","rgba(200,255,200,0.5)"];
    for (let i = 0; i < 8; i++) {
      const cx2 = 108 + i*118; const cy2 = 338;
      ctx.beginPath(); ctx.arc(cx2, cy2, 28, 0, Math.PI*2);
      ctx.fillStyle = dreamCols[i]; ctx.fill();
      ctx.strokeStyle = "rgba(167,139,250,0.4)"; ctx.lineWidth = 2; ctx.stroke();
      star(cx2, cy2, 10, "rgba(167,139,250,0.25)");
    }

    // ── Notes ──
    card(395, 280);
    ctx.fillStyle = "#7c3aed"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("✨  Stardust Notes", 100, 425);
    for (let i = 0; i < 4; i++) {
      const ly = 468 + i*50;
      star(94, ly-2, 7, "rgba(167,139,250,0.4)");
      ctx.beginPath(); ctx.moveTo(112, ly); ctx.lineTo(W-140, ly);
      ctx.strokeStyle = "rgba(167,139,250,0.2)"; ctx.lineWidth = 1.2; ctx.stroke();
    }

    ctx.font = "18px serif"; ctx.textAlign = "center";
    ["🌙","💫","⭐","✨","⭐","💫","🌙"].forEach((e,i) => ctx.fillText(e, 100+i*160, H-30));
    ctx.textAlign = "left";

  } else if (id === "kawaii") {
    // ── 🎀 Kawaii ──────────────────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#fff5fb"); bg.addColorStop(0.5, "#fff0f8"); bg.addColorStop(1, "#f5fff8");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Polka-dot pattern
    ctx.fillStyle = "rgba(255,182,193,0.15)";
    for (let x = 30; x < W; x += 52)
      for (let y = 30; y < H; y += 52) {
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI*2); ctx.fill();
      }

    // Big bow at top center
    const bowX = W/2, bowY = 68;
    const drawBow = () => {
      ctx.save();
      // Left loop
      ctx.beginPath(); ctx.ellipse(bowX-58, bowY-12, 56, 30, -0.3, 0, Math.PI*2);
      ctx.fillStyle = "#ff80aa"; ctx.fill();
      ctx.strokeStyle = "#ff4d88"; ctx.lineWidth = 2; ctx.stroke();
      // Right loop
      ctx.beginPath(); ctx.ellipse(bowX+58, bowY-12, 56, 30, 0.3, 0, Math.PI*2);
      ctx.fillStyle = "#ff80aa"; ctx.fill();
      ctx.strokeStyle = "#ff4d88"; ctx.lineWidth = 2; ctx.stroke();
      // Inner highlight on loops
      ctx.beginPath(); ctx.ellipse(bowX-52, bowY-16, 30, 14, -0.3, 0, Math.PI*2);
      ctx.fillStyle = "rgba(255,200,220,0.5)"; ctx.fill();
      ctx.beginPath(); ctx.ellipse(bowX+52, bowY-16, 30, 14, 0.3, 0, Math.PI*2);
      ctx.fillStyle = "rgba(255,200,220,0.5)"; ctx.fill();
      // Center knot
      ctx.beginPath(); ctx.arc(bowX, bowY, 20, 0, Math.PI*2);
      ctx.fillStyle = "#ff4d88"; ctx.fill();
      ctx.strokeStyle = "#e0005f"; ctx.lineWidth = 1.5; ctx.stroke();
      // Ribbon tails
      ctx.beginPath();
      ctx.moveTo(bowX-10, bowY+14); ctx.bezierCurveTo(bowX-20, bowY+40, bowX-40, bowY+60, bowX-20, bowY+80);
      ctx.strokeStyle = "#ff80aa"; ctx.lineWidth = 8; ctx.lineCap="round"; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bowX+10, bowY+14); ctx.bezierCurveTo(bowX+20, bowY+40, bowX+40, bowY+60, bowX+20, bowY+80);
      ctx.stroke();
      ctx.restore();
    };
    drawBow();

    // Banner
    const hb = ctx.createLinearGradient(0,130,0,180);
    hb.addColorStop(0,"rgba(255,182,213,0)"); hb.addColorStop(0.4,"rgba(255,182,213,0.18)"); hb.addColorStop(1,"rgba(255,182,213,0)");
    ctx.fillStyle = hb; ctx.fillRect(0,130,W,60);
    ctx.fillStyle = "#ff4d88"; ctx.font = "bold 30px Georgia, serif";
    ctx.textAlign = "center"; ctx.fillText("✿  Cart  ✿", W/2, 168); ctx.textAlign = "left";

    const card = (y: number, h2: number) => {
      ctx.fillStyle = "rgba(255,255,255,0.85)"; rrect(70, y, W-140, h2, 20); ctx.fill();
      ctx.save(); ctx.setLineDash([6,5]);
      ctx.strokeStyle = "rgba(255,105,180,0.35)"; ctx.lineWidth = 1.5;
      rrect(70, y, W-140, h2, 20); ctx.stroke(); ctx.restore();
    };

    // Cat paw print helper
    const paw = (px: number, py: number, pr: number, pc: string) => {
      ctx.fillStyle = pc;
      [[0,0,pr],[- pr*1.1,-pr*1.1,pr*0.55],[pr*1.1,-pr*1.1,pr*0.55],[-pr*2.0,-pr*0.3,pr*0.45],[pr*2.0,-pr*0.3,pr*0.45]].forEach(([ox,oy,or]) => {
        ctx.beginPath(); ctx.arc(px+ox, py+oy, or, 0, Math.PI*2); ctx.fill();
      });
    };

    // ── Name ──
    card(200, 100);
    ctx.fillStyle = "#ff4d88"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("💖  Name", 100, 232);
    paw(W-170, 248, 8, "rgba(255,105,180,0.3)");
    ctx.beginPath(); ctx.moveTo(100, 268); ctx.lineTo(W-140, 268);
    ctx.strokeStyle = "rgba(255,105,180,0.4)"; ctx.lineWidth = 1.5; ctx.stroke();

    // ── Color Loves ──
    card(318, 130);
    ctx.fillStyle = "#ff4d88"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("🌈  Fav Colors", 100, 350);
    const kawCols = ["rgba(255,182,213,0.6)","rgba(182,213,255,0.6)","rgba(213,182,255,0.6)",
      "rgba(182,255,213,0.6)","rgba(255,230,182,0.6)","rgba(255,182,182,0.6)",
      "rgba(182,255,255,0.6)","rgba(255,255,182,0.6)"];
    for (let i = 0; i < 8; i++) {
      const cx2 = 108 + i*118, cy2 = 408;
      ctx.beginPath(); ctx.arc(cx2, cy2, 26, 0, Math.PI*2);
      ctx.fillStyle = kawCols[i]; ctx.fill();
      ctx.strokeStyle = "rgba(255,105,180,0.4)"; ctx.lineWidth = 2; ctx.stroke();
      paw(cx2, cy2, 8, "rgba(255,105,180,0.2)");
    }

    // ── Notes ──
    card(465, 245);
    ctx.fillStyle = "#ff4d88"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("🎀  Notes", 100, 495);
    for (let i = 0; i < 3; i++) {
      const ly = 528 + i*52;
      ctx.font = "14px serif"; ctx.fillStyle = "rgba(255,105,180,0.4)"; ctx.fillText("♡", 92, ly+4);
      ctx.beginPath(); ctx.moveTo(112, ly); ctx.lineTo(W-140, ly);
      ctx.strokeStyle = "rgba(255,105,180,0.18)"; ctx.lineWidth = 1.2; ctx.stroke();
    }

    // Bottom
    ctx.font = "18px serif"; ctx.textAlign = "center";
    ["🎀","🐱","💕","✨","💕","🐱","🎀"].forEach((e,i) => ctx.fillText(e, 100+i*160, H-28));
    ctx.textAlign = "left";

  } else if (id === "princess") {
    // ── 👑 Princess ────────────────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#fffbf0"); bg.addColorStop(0.5, "#fff5e0"); bg.addColorStop(1, "#fff0f5");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Gold shimmer dots
    ctx.fillStyle = "rgba(255,200,50,0.15)";
    for (let i = 0; i < 60; i++) {
      ctx.beginPath();
      ctx.arc((i*137.5)%W, ((i*97)%H), 2.5, 0, Math.PI*2); ctx.fill();
    }

    // Double gold border
    ctx.strokeStyle = "rgba(212,160,23,0.5)"; ctx.lineWidth = 3;
    rrect(14, 14, W-28, H-28, 24); ctx.stroke();
    ctx.strokeStyle = "rgba(212,160,23,0.25)"; ctx.lineWidth = 1.5;
    rrect(22, 22, W-44, H-44, 20); ctx.stroke();

    // Crown decoration
    const crownX = W/2, crownY = 62;
    const drawCrown = () => {
      ctx.save();
      const cg = ctx.createLinearGradient(crownX-80, crownY-50, crownX+80, crownY+20);
      cg.addColorStop(0,"#ffd700"); cg.addColorStop(0.5,"#ffec6e"); cg.addColorStop(1,"#ffc200");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(crownX-80, crownY+20);
      ctx.lineTo(crownX-80, crownY-14);
      ctx.lineTo(crownX-50, crownY+4);
      ctx.lineTo(crownX, crownY-52);
      ctx.lineTo(crownX+50, crownY+4);
      ctx.lineTo(crownX+80, crownY-14);
      ctx.lineTo(crownX+80, crownY+20);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#d4a017"; ctx.lineWidth = 2; ctx.stroke();
      // Gems on crown
      [[crownX-70,crownY+8,"#e74c3c"],[crownX,crownY+4,"#9b59b6"],[crownX+70,crownY+8,"#3498db"]].forEach(([gx,gy,gc]) => {
        ctx.beginPath(); ctx.arc(gx as number, gy as number, 8, 0, Math.PI*2);
        ctx.fillStyle = gc as string; ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.2)"; ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath(); ctx.arc((gx as number)-2, (gy as number)-2, 3, 0, Math.PI*2);
        ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fill();
      });
      ctx.restore();
    };
    drawCrown();

    ctx.fillStyle = "#b8860b"; ctx.font = "bold 28px Georgia, serif";
    ctx.textAlign = "center"; ctx.fillText("Her Royal Highness", W/2, 118); ctx.textAlign = "left";

    // Decorative divider
    ctx.strokeStyle = "rgba(212,160,23,0.5)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(120, 134); ctx.lineTo(W-120, 134); ctx.stroke();
    ctx.font = "14px serif"; ctx.fillStyle = "rgba(212,160,23,0.6)";
    ctx.textAlign = "center"; ctx.fillText("✦  ✦  ✦", W/2, 148); ctx.textAlign = "left";

    const card = (y: number, h2: number) => {
      const cg = ctx.createLinearGradient(0, y, 0, y+h2);
      cg.addColorStop(0,"rgba(255,255,255,0.92)"); cg.addColorStop(1,"rgba(255,250,235,0.85)");
      ctx.fillStyle = cg; rrect(70, y, W-140, h2, 16); ctx.fill();
      ctx.strokeStyle = "rgba(212,160,23,0.3)"; ctx.lineWidth = 1.5;
      rrect(70, y, W-140, h2, 16); ctx.stroke();
    };

    // ── Name ──
    card(162, 100);
    ctx.fillStyle = "#b8860b"; ctx.font = "bold italic 16px Georgia, serif";
    ctx.fillText("✦  Princess Name", 100, 195);
    ctx.beginPath(); ctx.moveTo(100, 232); ctx.lineTo(W-140, 232);
    ctx.strokeStyle = "rgba(212,160,23,0.5)"; ctx.lineWidth = 1.5; ctx.stroke();

    // ── Color Loves ──
    card(278, 128);
    ctx.fillStyle = "#b8860b"; ctx.font = "bold italic 16px Georgia, serif";
    ctx.fillText("✦  Royal Colors", 100, 310);
    const prinCols = ["rgba(255,182,193,0.6)","rgba(221,160,221,0.6)","rgba(176,196,222,0.6)",
      "rgba(255,215,0,0.5)","rgba(255,160,122,0.6)","rgba(144,238,144,0.5)",
      "rgba(173,216,230,0.6)","rgba(255,228,196,0.6)"];
    for (let i = 0; i < 8; i++) {
      const cx2 = 108+i*118, cy2 = 370;
      // Gem-shaped (diamond) circle
      ctx.save(); ctx.translate(cx2, cy2);
      ctx.beginPath(); ctx.moveTo(0,-28); ctx.lineTo(22,0); ctx.lineTo(0,28); ctx.lineTo(-22,0); ctx.closePath();
      ctx.fillStyle = prinCols[i]; ctx.fill();
      ctx.strokeStyle = "rgba(212,160,23,0.5)"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }

    // ── Notes ──
    card(422, 270);
    ctx.fillStyle = "#b8860b"; ctx.font = "bold italic 16px Georgia, serif";
    ctx.fillText("✦  Royal Notes", 100, 454);
    for (let i = 0; i < 4; i++) {
      const ly = 495 + i*46;
      ctx.fillStyle = "rgba(212,160,23,0.5)"; ctx.font = "10px serif";
      ctx.fillText("✦", 90, ly+4);
      ctx.beginPath(); ctx.moveTo(108, ly); ctx.lineTo(W-140, ly);
      ctx.strokeStyle = "rgba(212,160,23,0.2)"; ctx.lineWidth = 1.2; ctx.stroke();
    }

    // Corner stars
    [[44,44],[W-44,44],[44,H-44],[W-44,H-44]].forEach(([sx,sy]) => star(sx,sy,14,"rgba(212,160,23,0.45)"));

    ctx.font = "16px serif"; ctx.textAlign = "center";
    ["👑","✦","💎","✦","💎","✦","👑"].forEach((e,i) => ctx.fillText(e, 100+i*160, H-26));
    ctx.textAlign = "left";

  } else if (id === "rainbow") {
    // ── 🌈 Rainbow Diary ───────────────────────────────────────
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);

    // Rainbow arch
    const rainbowColors = ["#ff4d4d","#ff9900","#ffd700","#33cc33","#0099ff","#6633ff","#cc33ff"];
    const arcX = W/2, arcY = 20, arcR = W*0.48;
    for (let i = rainbowColors.length-1; i >= 0; i--) {
      ctx.beginPath();
      ctx.arc(arcX, arcY, arcR - i*18, 0, Math.PI);
      ctx.strokeStyle = rainbowColors[i];
      ctx.lineWidth = 22;
      ctx.globalAlpha = 0.35;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Clouds
    const cloud = (cx2: number, cy2: number, cs: number) => {
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      [[0,0,cs],[cs*0.9,-cs*0.35,cs*0.75],[- cs*0.9,-cs*0.35,cs*0.7],[cs*1.65,0,cs*0.6],[- cs*1.65,0,cs*0.6]].forEach(([ox,oy,or]) => {
        ctx.beginPath(); ctx.arc(cx2+ox, cy2+oy, or, 0, Math.PI*2); ctx.fill();
      });
    };
    cloud(130, 30, 28); cloud(W-130, 30, 24); cloud(W/2-50, 22, 18);

    // Title
    ctx.font = "bold 34px Georgia, serif"; ctx.textAlign = "center";
    const titles = "🌈  Rainbow Diary  🌈";
    ctx.fillStyle = "#ff4d4d"; ctx.fillText(titles, W/2+2, 135);
    const tg = ctx.createLinearGradient(W/2-200,0,W/2+200,0);
    ["#ff4d4d","#ff9900","#33cc33","#0099ff","#cc33ff"].forEach((c,i) => tg.addColorStop(i/4, c));
    ctx.fillStyle = tg; ctx.fillText(titles, W/2, 133); ctx.textAlign = "left";

    // Wavy divider
    ctx.beginPath(); ctx.moveTo(60, 158);
    for (let x = 60; x < W-60; x += 30)
      ctx.quadraticCurveTo(x+15, 158+(Math.sin(x*0.08)*10), x+30, 158);
    ctx.strokeStyle = "rgba(255,100,100,0.3)"; ctx.lineWidth = 2; ctx.stroke();

    const card = (y: number, h2: number, borderColor: string) => {
      ctx.fillStyle = "rgba(255,255,255,0.9)"; rrect(70, y, W-140, h2, 18); ctx.fill();
      ctx.save(); ctx.setLineDash([8,5]);
      ctx.strokeStyle = borderColor; ctx.lineWidth = 2;
      rrect(70, y, W-140, h2, 18); ctx.stroke(); ctx.restore();
    };

    // ── Name ──
    card(170, 100, "rgba(255,77,77,0.4)");
    ctx.fillStyle = "#ff4d4d"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("🌈  Name", 100, 202);
    ctx.beginPath(); ctx.moveTo(100, 242); ctx.lineTo(W-140, 242);
    const ul = ctx.createLinearGradient(100, 0, W-140, 0);
    ul.addColorStop(0,"#ff4d4d"); ul.addColorStop(0.33,"#ffd700"); ul.addColorStop(0.66,"#33cc33"); ul.addColorStop(1,"#cc33ff");
    ctx.strokeStyle = ul; ctx.lineWidth = 2; ctx.stroke();

    // ── Color Loves ──
    card(285, 130, "rgba(255,153,0,0.35)");
    ctx.fillStyle = "#ff9900"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("🎨  Color Loves", 100, 316);
    const rbCols = ["#ff6b6b","#ffa56b","#ffe06b","#6bffa5","#6bb5ff","#a56bff","#ff6bda","#ffffff"];
    for (let i = 0; i < 8; i++) {
      const cx2 = 108+i*118, cy2 = 375;
      ctx.beginPath(); ctx.arc(cx2, cy2, 28, 0, Math.PI*2);
      ctx.fillStyle = rbCols[i]+"80"; ctx.fill();
      ctx.strokeStyle = rbCols[i]; ctx.lineWidth = 2.5; ctx.stroke();
    }

    // ── Notes ──
    card(432, 270, "rgba(51,204,51,0.3)");
    ctx.fillStyle = "#0099ff"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("✏️  Notes", 100, 462);
    const noteColors = ["#ff4d4d","#ff9900","#ffd700","#33cc33"];
    for (let i = 0; i < 4; i++) {
      const ly = 503 + i*47;
      ctx.fillStyle = noteColors[i]+"80"; ctx.font = "16px serif"; ctx.fillText("•", 94, ly+4);
      ctx.beginPath(); ctx.moveTo(112, ly); ctx.lineTo(W-140, ly);
      ctx.strokeStyle = noteColors[i]+"40"; ctx.lineWidth = 1.5; ctx.stroke();
    }

    // Sun
    ctx.save(); ctx.fillStyle = "rgba(255,215,0,0.6)";
    ctx.beginPath(); ctx.arc(W-58, H-58, 26, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "rgba(255,165,0,0.5)"; ctx.lineWidth = 2;
    for (let a = 0; a < 8; a++) {
      const ang = (a*Math.PI)/4;
      ctx.beginPath();
      ctx.moveTo(W-58+Math.cos(ang)*30, H-58+Math.sin(ang)*30);
      ctx.lineTo(W-58+Math.cos(ang)*42, H-58+Math.sin(ang)*42);
      ctx.stroke();
    }
    ctx.restore();
    ctx.font = "16px serif"; ctx.textAlign = "center";
    ["🌈","☁️","🌟","💫","🌟","☁️","🌈"].forEach((e,i) => ctx.fillText(e, 100+i*160, H-28));
    ctx.textAlign = "left";

  } else if (id === "fairy") {
    // ── 🦋 Fairy Dust ──────────────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#f0feff"); bg.addColorStop(0.5, "#f0f4ff"); bg.addColorStop(1, "#fdf0ff");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Fairy dust particles
    ctx.fillStyle = "rgba(150,200,255,0.25)";
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.arc((i*173)%W, ((i*113+50)%H), 2+(i%3), 0, Math.PI*2); ctx.fill();
    }

    // Butterflies (2 wings each side)
    const butterfly = (bx: number, by: number, bs: number, bc: string) => {
      ctx.save(); ctx.fillStyle = bc; ctx.globalAlpha = 0.55;
      // Left wings
      ctx.beginPath(); ctx.ellipse(bx-bs*1.1, by-bs*0.5, bs, bs*0.65, 0.5, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(bx-bs*0.8, by+bs*0.4, bs*0.7, bs*0.45, -0.4, 0, Math.PI*2); ctx.fill();
      // Right wings
      ctx.beginPath(); ctx.ellipse(bx+bs*1.1, by-bs*0.5, bs, bs*0.65, -0.5, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(bx+bs*0.8, by+bs*0.4, bs*0.7, bs*0.45, 0.4, 0, Math.PI*2); ctx.fill();
      // Body
      ctx.globalAlpha = 0.8; ctx.fillStyle = "#666";
      ctx.beginPath(); ctx.ellipse(bx, by, 3, bs*0.8, 0, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    };
    butterfly(80, 80, 28, "#a78bfa");
    butterfly(W-80, 80, 24, "#f0abfc");
    butterfly(W-60, H-70, 20, "#67e8f9");
    butterfly(70, H-70, 22, "#a78bfa");

    // Header
    const hg = ctx.createLinearGradient(0,0,W,0);
    hg.addColorStop(0,"#22d3ee"); hg.addColorStop(0.5,"#a78bfa"); hg.addColorStop(1,"#f0abfc");
    ctx.fillStyle = hg; rrect(0,0,W,108,[0,0,50,50]); ctx.fill();
    ctx.globalAlpha = 0.15; ctx.fillStyle="#fff";
    ctx.beginPath(); ctx.arc(100,-20,90,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    ctx.fillStyle="#fff"; ctx.font = "bold 34px Georgia, serif";
    ctx.textAlign = "center"; ctx.fillText("🦋  Fairy Dust  🌿", W/2, 68); ctx.textAlign = "left";

    // Magic wand
    const wandX = W-120, wandY = 52;
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wandX+30, wandY-30); ctx.lineTo(wandX-30, wandY+30); ctx.stroke();
    star(wandX+30, wandY-30, 14, "rgba(255,255,150,0.9)");
    ctx.restore();

    const card = (y: number, h2: number) => {
      ctx.fillStyle = "rgba(255,255,255,0.82)"; rrect(70, y, W-140, h2, 20); ctx.fill();
      ctx.save(); ctx.setLineDash([5,5]);
      ctx.strokeStyle = "rgba(167,139,250,0.3)"; ctx.lineWidth = 1.5;
      rrect(70, y, W-140, h2, 20); ctx.stroke(); ctx.restore();
    };

    // Sparkle helper
    const fSparkle = (sx: number, sy: number, sc: string) => {
      ctx.strokeStyle = sc; ctx.lineWidth = 1.5;
      for (let a = 0; a < 6; a++) {
        const ang = (a*Math.PI)/3;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx+Math.cos(ang)*10, sy+Math.sin(ang)*10);
        ctx.stroke();
      }
    };

    // ── Name ──
    card(130, 100);
    ctx.fillStyle = "#7c3aed"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("🌿  Name", 100, 162);
    fSparkle(W-160, 175, "rgba(167,139,250,0.5)"); fSparkle(W-130, 165, "rgba(240,171,252,0.5)");
    ctx.beginPath(); ctx.moveTo(100, 200); ctx.lineTo(W-140, 200);
    ctx.strokeStyle = "rgba(167,139,250,0.4)"; ctx.lineWidth = 1.5; ctx.stroke();

    // ── Color Loves ──
    card(246, 130);
    ctx.fillStyle = "#7c3aed"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("🌈  Color Loves", 100, 278);
    const faeryCols = ["rgba(167,139,250,0.5)","rgba(240,171,252,0.5)","rgba(103,232,249,0.5)",
      "rgba(134,239,172,0.5)","rgba(253,186,116,0.5)","rgba(252,165,165,0.5)",
      "rgba(196,181,253,0.5)","rgba(255,255,255,0.8)"];
    for (let i = 0; i < 8; i++) {
      const cx2 = 108+i*118, cy2 = 338;
      // Hexagon shape
      ctx.save(); ctx.translate(cx2, cy2);
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const ang = (s*Math.PI)/3 - Math.PI/6;
        if (s===0) ctx.moveTo(Math.cos(ang)*28, Math.sin(ang)*28);
        else ctx.lineTo(Math.cos(ang)*28, Math.sin(ang)*28);
      }
      ctx.closePath();
      ctx.fillStyle = faeryCols[i]; ctx.fill();
      ctx.strokeStyle = "rgba(167,139,250,0.4)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }

    // ── Notes ──
    card(393, 290);
    ctx.fillStyle = "#7c3aed"; ctx.font = "bold 15px -apple-system, sans-serif";
    ctx.fillText("✨  Fairy Notes", 100, 423);
    for (let i = 0; i < 4; i++) {
      const ly = 464 + i*50;
      fSparkle(90, ly-2, "rgba(167,139,250,0.4)");
      ctx.beginPath(); ctx.moveTo(108, ly); ctx.lineTo(W-140, ly);
      ctx.strokeStyle = "rgba(167,139,250,0.18)"; ctx.lineWidth = 1.2; ctx.stroke();
    }

    ctx.font = "18px serif"; ctx.textAlign = "center";
    ["🦋","🌿","✨","💫","✨","🌿","🦋"].forEach((e,i) => ctx.fillText(e, 100+i*160, H-28));
    ctx.textAlign = "left";
  }
}

// ─── Stroke rendering ─────────────────────────────────────────────────────────

function renderStroke(ctx: CanvasRenderingContext2D, stroke: Stroke | null | undefined) {
  if (!stroke || !stroke.points || stroke.points.length === 0) return;
  const { points, color, size, opacity, tool } = stroke;
  if (points.length < 2) {
    if (points.length === 1) {
      ctx.beginPath();
      ctx.arc(points[0].x, points[0].y, size * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = opacity;
      ctx.fill();
    }
    return;
  }

  ctx.save();
  ctx.globalAlpha = tool === "marker" ? Math.min(opacity * 0.75, 0.75) : opacity;
  ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
  ctx.strokeStyle = tool === "eraser" ? "rgba(0,0,0,1)" : color;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (tool === "pencil") {
    // Pressure-sensitive, slightly grainy
    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1];
      const p1 = points[i];
      const w = size * (0.4 + p0.pressure * 1.2);
      ctx.lineWidth = Math.max(w, 0.5);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  } else if (tool === "brush") {
    // Soft, pressure-sensitive, tapers
    ctx.lineWidth = size;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const p = points[i];
      const n = points[i + 1];
      const mx = (p.x + n.x) / 2;
      const my = (p.y + n.y) / 2;
      const w = size * (0.3 + p.pressure * 1.5);
      ctx.lineWidth = Math.max(w, 0.8);
      ctx.quadraticCurveTo(p.x, p.y, mx, my);
    }
    ctx.stroke();
  } else if (tool === "marker") {
    ctx.lineWidth = size * 1.8;
    ctx.globalAlpha = opacity * 0.6;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const p = points[i], n = points[i + 1];
      ctx.quadraticCurveTo(p.x, p.y, (p.x + n.x) / 2, (p.y + n.y) / 2);
    }
    ctx.stroke();
  } else {
    // Pen / eraser: consistent smooth
    ctx.lineWidth = size;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const p = points[i], n = points[i + 1];
      ctx.quadraticCurveTo(p.x, p.y, (p.x + n.x) / 2, (p.y + n.y) / 2);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }
  ctx.restore();
}

// ─── Page Component ───────────────────────────────────────────────────────────

export default function PencilStudioPage() {
  const templateCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState("#000000");
  const [strokeSize, setStrokeSize] = useState(4);
  const [opacity, setOpacity] = useState(0.9);
  const [template, setTemplate] = useState("profile");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [undoneStrokes, setUndoneStrokes] = useState<Stroke[]>([]);
  const [showTemplates, setShowTemplates] = useState(true);
  const [scale, setScale] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Photo templates — persisted in localStorage
  const [photoTemplates, setPhotoTemplates] = useState<PhotoTemplate[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("pencil_photo_templates");
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Enter / exit true OS-level fullscreen via the browser Fullscreen API
  const enterFullscreen = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // Fallback: just use CSS overlay if API is unavailable
      setIsFullscreen(true);
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else setIsFullscreen(false);
    } catch {
      setIsFullscreen(false);
    }
  }, []);

  // Sync React state with the real fullscreen state (handles Esc key natively too)
  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const isDrawing = useRef(false);
  const currentStroke = useRef<Stroke | null>(null);

  // Upload photos as templates
  const handlePhotoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        const id = `photo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const label = file.name.replace(/\.[^/.]+$/, "");
        setPhotoTemplates((prev) => {
          const updated = [...prev, { id, label, dataUrl }];
          localStorage.setItem("pencil_photo_templates", JSON.stringify(updated));
          return updated;
        });
        setTemplate(id);
      };
      reader.readAsDataURL(file);
    });
    if (photoInputRef.current) photoInputRef.current.value = "";
  }, []);

  const deletePhotoTemplate = useCallback((id: string) => {
    setPhotoTemplates((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      localStorage.setItem("pencil_photo_templates", JSON.stringify(updated));
      return updated;
    });
    setTemplate((cur) => (cur === id ? "profile" : cur));
  }, []);

  // Scale canvas — normal uses container width, fullscreen fills viewport
  useEffect(() => {
    const update = () => {
      if (isFullscreen) {
        const sw = (window.innerWidth - 32) / CW;
        const sh = (window.innerHeight - 116) / CH;
        setScale(Math.min(1, sw, sh));
      } else {
        if (!containerRef.current) return;
        const { width } = containerRef.current.getBoundingClientRect();
        setScale(Math.min(1, (width - 32) / CW));
      }
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [isFullscreen]);


  // Draw template (built-in or photo) when selection changes
  useEffect(() => {
    const canvas = templateCanvasRef.current;
    if (!canvas) return;
    const photo = photoTemplates.find((p) => p.id === template);
    if (photo) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, CW, CH);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, CW, CH);
        // Cover: fill canvas, crop edges if needed
        const scale = Math.max(CW / img.width, CH / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (CW - w) / 2, (CH - h) / 2, w, h);
      };
      img.src = photo.dataUrl;
    } else {
      drawTemplate(canvas, template);
    }
  }, [template, photoTemplates]);

  // Redraw drawing layer when strokes change
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, CW, CH);
    for (const s of strokes) renderStroke(ctx, s);
  }, [strokes]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / scale,
      y: (e.clientY - rect.top) / scale,
      pressure: e.pressure > 0 ? e.pressure : 0.5,
    };
  };

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawing.current = true;
    const pos = getPos(e);
    currentStroke.current = {
      points: [pos],
      color: tool === "eraser" ? "#000000" : color,
      size: tool === "eraser" ? strokeSize * 3.5 : strokeSize,
      opacity,
      tool,
    };
    setUndoneStrokes([]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool, color, strokeSize, opacity, scale]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current || !currentStroke.current) return;
    const pos = getPos(e);
    currentStroke.current.points.push(pos);

    // Live draw current stroke
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, CW, CH);
    for (const s of strokes) renderStroke(ctx, s);
    renderStroke(ctx, currentStroke.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes, scale]);

  const handlePointerUp = useCallback(() => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    const s = currentStroke.current;
    currentStroke.current = null;
    if (s && s.points.length > 0) {
      setStrokes((prev) => [...prev, s]);
    }
  }, []);

  const undo = () => {
    if (!strokes.length) return;
    const last = strokes[strokes.length - 1];
    setStrokes((p) => p.slice(0, -1));
    setUndoneStrokes((p) => [...p, last]);
  };

  const redo = () => {
    if (!undoneStrokes.length) return;
    const next = undoneStrokes[undoneStrokes.length - 1];
    setUndoneStrokes((p) => p.slice(0, -1));
    setStrokes((p) => [...p, next]);
  };

  const clear = () => {
    if (!strokes.length) return;
    setStrokes([]);
    setUndoneStrokes([]);
  };

  const reset = () => {
    setStrokes([]);
    setUndoneStrokes([]);
    setTool("pen");
    setColor("#000000");
    setStrokeSize(4);
    setOpacity(0.9);
    setTemplate("profile");
    toast.success("Canvas reset!");
  };

  const download = () => {
    const out = document.createElement("canvas");
    out.width = CW; out.height = CH;
    const ctx = out.getContext("2d")!;
    if (templateCanvasRef.current) ctx.drawImage(templateCanvasRef.current, 0, 0);
    if (drawCanvasRef.current) ctx.drawImage(drawCanvasRef.current, 0, 0);
    const a = document.createElement("a");
    a.download = `customer-note-${template}-${Date.now()}.png`;
    a.href = out.toDataURL("image/png");
    a.click();
    toast.success("Image saved!");
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* ── Top bar ──────────────────────────────────────────────── */}
      <div className="shrink-0 flex items-center gap-3 px-5 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-2 mr-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-pink-400 to-purple-500 shadow-sm">
            <PenLine className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight">Pencil Studio</h1>
            <p className="text-[10px] text-muted-foreground leading-tight">Customer Notes</p>
          </div>
        </div>

        <div className="h-5 w-px bg-border" />

        {/* Tools */}
        <div className="flex gap-1 bg-muted rounded-xl p-1">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTool(t.id)}
              title={t.label}
              className={cn(
                "h-8 w-8 rounded-lg text-base transition-all flex items-center justify-center",
                tool === t.id
                  ? "bg-white dark:bg-card shadow-sm scale-105"
                  : "hover:bg-white/50 dark:hover:bg-card/50"
              )}
            >
              {t.emoji}
            </button>
          ))}
        </div>

        <div className="h-5 w-px bg-border" />

        {/* Stroke size */}
        <div className="flex items-center gap-1.5">
          <button onClick={() => setStrokeSize((s) => Math.max(1, s - 1))}
            className="h-6 w-6 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors">
            <Minus className="h-3 w-3" />
          </button>
          <div className="flex h-8 w-16 items-center justify-center gap-1">
            <div
              className="rounded-full bg-foreground transition-all"
              style={{ width: Math.min(strokeSize * 4, 32), height: Math.min(strokeSize * 4, 32), opacity: 0.8 }}
            />
          </div>
          <button onClick={() => setStrokeSize((s) => Math.min(40, s + 1))}
            className="h-6 w-6 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors">
            <Plus className="h-3 w-3" />
          </button>
          <span className="text-xs text-muted-foreground w-6 tabular-nums">{strokeSize}</span>
        </div>

        <div className="h-5 w-px bg-border" />

        {/* Opacity */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Opacity</span>
          <input
            type="range" min={0.05} max={1} step={0.05} value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="w-20 accent-primary"
          />
          <span className="text-xs text-muted-foreground w-8 tabular-nums">{Math.round(opacity * 100)}%</span>
        </div>

        <div className="flex-1" />

        {/* Actions */}
        <div className="flex gap-1.5">
          <button onClick={undo} disabled={!strokes.length} title="Undo"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-muted disabled:opacity-30 transition-all">
            <Undo2 className="h-4 w-4" />
          </button>
          <button onClick={redo} disabled={!undoneStrokes.length} title="Redo"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-muted disabled:opacity-30 transition-all">
            <Redo2 className="h-4 w-4" />
          </button>
          <button onClick={clear} disabled={!strokes.length} title="Clear strokes"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-red-50 hover:border-red-200 hover:text-red-500 disabled:opacity-30 transition-all">
            <Trash2 className="h-4 w-4" />
          </button>
          <button onClick={reset} title="Reset everything (strokes, tool, color, template)"
            className="flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-medium text-muted-foreground hover:bg-orange-50 hover:border-orange-200 hover:text-orange-600 transition-all">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button onClick={enterFullscreen} title="True OS fullscreen (F11)"
            className="flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-medium text-muted-foreground hover:bg-violet-50 hover:border-violet-300 hover:text-violet-600 transition-all">
            <Maximize2 className="h-3.5 w-3.5" /> Fullscreen
          </button>
          <button onClick={download} title="Download PNG"
            className="flex h-8 items-center gap-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-purple-500 px-3 text-xs font-semibold text-white shadow-sm hover:shadow-md hover:scale-[1.02] transition-all">
            <Download className="h-3.5 w-3.5" /> Save PNG
          </button>
        </div>
      </div>

      {/* ── Body ─────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left: Color palette + template panel ──────────────── */}
        <div className={cn(
          "shrink-0 flex flex-col border-r border-border bg-card transition-all duration-300 overflow-hidden",
          showTemplates ? "w-52" : "w-14"
        )}>
          {/* Toggle button */}
          <button
            onClick={() => setShowTemplates(!showTemplates)}
            className="flex items-center justify-between px-3 py-2.5 border-b border-border text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            {showTemplates && <span className="flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-pink-400" /> Templates</span>}
            {showTemplates ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>

          {showTemplates && (
            <>
              {/* Templates */}
              <div className="flex-1 overflow-y-auto p-2 scrollbar-none space-y-0.5">
                {/* General group */}
                <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground px-2 pt-1 pb-0.5">General</p>
                {TEMPLATES.filter(t => t.group === "general").map((t) => (
                  <button key={t.id} onClick={() => setTemplate(t.id)}
                    className={cn(
                      "w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-all",
                      template === t.id
                        ? "bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950/30 dark:to-purple-950/30 border border-pink-200 dark:border-pink-800 text-foreground"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    )}>
                    <span className="text-lg">{t.emoji}</span>
                    <span>{t.label}</span>
                    {template === t.id && <span className="ml-auto text-[9px] font-bold uppercase tracking-wide text-pink-500">Active</span>}
                  </button>
                ))}

                {/* Photo templates group */}
                <div className="pt-2 pb-0.5 px-2 flex items-center gap-1.5">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-sky-500">Photos 🖼️</p>
                  <div className="flex-1 h-px bg-gradient-to-r from-sky-200 to-transparent" />
                </div>

                {/* Upload button */}
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
                <button
                  onClick={() => photoInputRef.current?.click()}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium border border-dashed border-sky-300 dark:border-sky-700 text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30 transition-all"
                >
                  <ImagePlus className="h-4 w-4 shrink-0" />
                  <span>Upload photo(s)</span>
                </button>

                {photoTemplates.length === 0 && (
                  <p className="text-[10px] text-muted-foreground px-3 py-1">
                    No photos yet — upload one above
                  </p>
                )}

                {photoTemplates.map((p) => (
                  <div key={p.id} className="relative group">
                    <button
                      onClick={() => setTemplate(p.id)}
                      className={cn(
                        "w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-all pr-8",
                        template === p.id
                          ? "bg-gradient-to-r from-sky-50 to-blue-50 dark:from-sky-950/30 dark:to-blue-950/30 border border-sky-200 dark:border-sky-800 text-foreground"
                          : "hover:bg-muted text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {/* Tiny thumbnail */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.dataUrl}
                        alt={p.label}
                        className="h-7 w-10 rounded object-cover shrink-0 border border-border"
                      />
                      <span className="truncate">{p.label}</span>
                      {template === p.id && (
                        <span className="ml-auto text-[9px] font-bold uppercase tracking-wide text-sky-500 shrink-0">Active</span>
                      )}
                    </button>
                    {/* Delete */}
                    <button
                      onClick={() => deletePhotoTemplate(p.id)}
                      title="Remove photo"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-red-100 dark:bg-red-900/40 text-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-200 dark:hover:bg-red-800/60"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                {/* Girly group */}
                <div className="pt-2 pb-0.5 px-2 flex items-center gap-1.5">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-pink-400">Girly ✨</p>
                  <div className="flex-1 h-px bg-gradient-to-r from-pink-200 to-transparent" />
                </div>
                {TEMPLATES.filter(t => t.group === "girly").map((t) => (
                  <button key={t.id} onClick={() => setTemplate(t.id)}
                    className={cn(
                      "w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-all",
                      template === t.id
                        ? "bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950/30 dark:to-purple-950/30 border border-pink-200 dark:border-pink-800 text-foreground"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    )}>
                    <span className="text-lg">{t.emoji}</span>
                    <span>{t.label}</span>
                    {template === t.id && <span className="ml-auto text-[9px] font-bold uppercase tracking-wide text-pink-500">Active</span>}
                  </button>
                ))}
              </div>

              {/* Colors */}
              <div className="border-t border-border p-3">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Colors</p>
                <div className="grid grid-cols-6 gap-1.5 mb-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => { setColor(c); if (tool === "eraser") setTool("pen"); }}
                      title={c}
                      className={cn(
                        "h-6 w-6 rounded-full border-2 transition-all hover:scale-125 active:scale-95",
                        color === c ? "border-foreground scale-125 shadow-md" : "border-transparent",
                        c === "#ffffff" ? "border border-gray-200" : ""
                      )}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                {/* Custom color */}
                <div className="flex items-center gap-2">
                  <input type="color" value={color} onChange={(e) => setColor(e.target.value)}
                    className="h-8 w-8 rounded-full cursor-pointer border-2 border-border"
                    title="Custom color" />
                  <span className="text-[10px] font-mono text-muted-foreground flex-1">{color}</span>
                  <div className="h-6 w-6 rounded-full border border-border shadow-sm" style={{ backgroundColor: color }} />
                </div>
              </div>
            </>
          )}

          {/* Collapsed: just color swatches */}
          {!showTemplates && (
            <div className="flex flex-col items-center gap-1.5 py-3 overflow-y-auto scrollbar-none">
              {COLORS.map((c) => (
                <button key={c} onClick={() => setColor(c)} title={c}
                  className={cn(
                    "h-7 w-7 rounded-full border-2 transition-all hover:scale-125",
                    color === c ? "border-foreground scale-125 shadow-md" : "border-transparent",
                    c === "#ffffff" ? "border border-gray-200" : ""
                  )}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          )}
        </div>

        {/* ── Canvas area (also becomes fullscreen overlay) ─────── */}
        <div
          ref={containerRef}
          className={cn(
            "flex-1 overflow-auto bg-muted/30 flex items-start justify-center p-4 select-none",
            isFullscreen && "fixed inset-0 z-50 bg-gray-950 flex-col items-center justify-center overflow-hidden"
          )}
        >
          {/* Canvas wrapper */}
          <div
            style={{ width: CW * scale, height: CH * scale }}
            className={cn(
              "relative overflow-hidden shrink-0",
              isFullscreen
                ? "rounded-2xl shadow-2xl ring-2 ring-white/10"
                : "rounded-2xl shadow-2xl ring-1 ring-black/10"
            )}
          >
            {/* Template canvas */}
            <canvas
              ref={templateCanvasRef}
              width={CW} height={CH}
              className="absolute inset-0"
              style={{ width: CW * scale, height: CH * scale }}
            />
            {/* Drawing canvas */}
            <canvas
              ref={drawCanvasRef}
              width={CW} height={CH}
              className="absolute inset-0"
              style={{
                width: CW * scale,
                height: CH * scale,
                cursor: tool === "eraser" ? "cell" : "crosshair",
                touchAction: "none",
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            />
          </div>

          {/* Floating toolbar — only visible in fullscreen */}
          {isFullscreen && (
            <div className="mt-4 flex items-center gap-2 bg-gray-900/95 backdrop-blur-xl border border-white/10 rounded-2xl px-4 py-2.5 shadow-2xl flex-wrap justify-center">
              {/* Tools */}
              <div className="flex gap-1 bg-gray-800 rounded-xl p-1">
                {TOOLS.map((t) => (
                  <button key={t.id} onClick={() => setTool(t.id)} title={t.label}
                    className={cn(
                      "h-9 w-9 rounded-lg text-lg flex items-center justify-center transition-all",
                      tool === t.id ? "bg-white/20 shadow-sm scale-110" : "hover:bg-white/10"
                    )}>
                    {t.emoji}
                  </button>
                ))}
              </div>

              <div className="h-6 w-px bg-white/10" />

              {/* Colors */}
              <div className="flex gap-1.5 items-center flex-wrap">
                {COLORS.slice(0, 12).map((c) => (
                  <button key={c} onClick={() => { setColor(c); if (tool === "eraser") setTool("pen"); }}
                    className={cn(
                      "h-7 w-7 rounded-full border-2 transition-all hover:scale-125",
                      color === c ? "border-white scale-125 shadow-lg" : "border-transparent",
                      c === "#ffffff" ? "border border-gray-400" : ""
                    )}
                    style={{ backgroundColor: c }} />
                ))}
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)}
                  className="h-7 w-7 rounded-full cursor-pointer border-2 border-white/20" />
              </div>

              <div className="h-6 w-px bg-white/10" />

              {/* Size */}
              <div className="flex items-center gap-1.5">
                <button onClick={() => setStrokeSize((s) => Math.max(1, s - 1))}
                  className="h-6 w-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 text-white transition-colors">
                  <Minus className="h-3 w-3" />
                </button>
                <span className="text-white text-xs font-mono w-5 text-center">{strokeSize}</span>
                <button onClick={() => setStrokeSize((s) => Math.min(40, s + 1))}
                  className="h-6 w-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 text-white transition-colors">
                  <Plus className="h-3 w-3" />
                </button>
              </div>

              <div className="h-6 w-px bg-white/10" />

              {/* Undo / Redo / Clear */}
              <div className="flex gap-1">
                <button onClick={undo} disabled={!strokes.length}
                  className="h-8 w-8 flex items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 transition-all">
                  <Undo2 className="h-4 w-4" />
                </button>
                <button onClick={redo} disabled={!undoneStrokes.length}
                  className="h-8 w-8 flex items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 transition-all">
                  <Redo2 className="h-4 w-4" />
                </button>
                <button onClick={clear} disabled={!strokes.length}
                  className="h-8 w-8 flex items-center justify-center rounded-lg bg-white/10 text-white hover:bg-red-500/40 disabled:opacity-30 transition-all">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="h-6 w-px bg-white/10" />

              <button onClick={download}
                className="flex h-8 items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 px-3 text-xs font-semibold text-white shadow-md hover:shadow-lg hover:scale-[1.02] transition-all">
                <Download className="h-3.5 w-3.5" /> Save
              </button>

              <button onClick={exitFullscreen} title="Exit fullscreen (Esc)"
                className="flex h-8 items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3 text-xs font-semibold text-white hover:bg-white/20 transition-all">
                <Minimize2 className="h-3.5 w-3.5" /> Exit
              </button>
            </div>
          )}

          {isFullscreen && (
            <p className="mt-2 text-[11px] text-white/30">Press Esc to exit · Apple Pencil pressure supported</p>
          )}
        </div>

        {/* ── Right: Tool info panel ─────────────────────────────── */}
        <div className="hidden xl:flex shrink-0 w-44 flex-col border-l border-border bg-card p-3 gap-4">
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Current Tool</p>
            <div className="rounded-xl bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20 border border-pink-100 dark:border-pink-900 p-3 text-center">
              <div className="text-3xl mb-1">{TOOLS.find((t) => t.id === tool)?.emoji}</div>
              <p className="text-xs font-semibold capitalize">{tool}</p>
            </div>
          </div>

          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Active Color</p>
            <div className="flex items-center gap-2 rounded-xl border border-border p-2.5">
              <div className="h-8 w-8 rounded-full border border-border shadow-sm shrink-0"
                style={{ backgroundColor: color }} />
              <span className="text-[10px] font-mono text-muted-foreground break-all">{color}</span>
            </div>
          </div>

          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Canvas</p>
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <div className="flex justify-between"><span>Strokes</span><span className="font-semibold text-foreground">{strokes.length}</span></div>
              <div className="flex justify-between"><span>Size</span><span className="font-semibold text-foreground">{strokeSize}px</span></div>
              <div className="flex justify-between"><span>Opacity</span><span className="font-semibold text-foreground">{Math.round(opacity * 100)}%</span></div>
              <div className="flex justify-between"><span>Scale</span><span className="font-semibold text-foreground">{Math.round(scale * 100)}%</span></div>
            </div>
          </div>

          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Tips ✨</p>
            <div className="space-y-2 text-[10px] text-muted-foreground leading-relaxed">
              {[
                "🍎 Apple Pencil works perfectly — pressure detected!",
                "↩️ Cmd+Z to undo",
                "📱 Touch-friendly on any device",
                "💾 Download as high-quality 1200×800 PNG",
              ].map((tip) => (
                <p key={tip}>{tip}</p>
              ))}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
