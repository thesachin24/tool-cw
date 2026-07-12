"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Plus, Trash2, RotateCcw, Volume2, VolumeX, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ColorSlice { id: string; color: string; name: string }
interface Particle {
  x: number; y: number; vx: number; vy: number;
  r: number; rs: number; color: string; size: number; op: number;
  shape: "rect" | "circle" | "dot";
}

// ─── Cute pastel default slices ───────────────────────────────────────────────

const DEFAULT_SLICES: ColorSlice[] = [
  { id: "1", color: "#FF8FB1", name: "Blush Pink" },
  { id: "2", color: "#F15B5B", name: "Cherry Red" },
  { id: "3", color: "#5BC878", name: "Mint Green" },
  { id: "4", color: "#5DA9F6", name: "Ocean Blue" },
  { id: "5", color: "#F7D154", name: "Lime Yellow" },
  { id: "6", color: "#F59E42", name: "Sunset Orange" },
  { id: "7", color: "#F7F7F7", name: "Pearl White" },
  { id: "8", color: "#9CA3AF", name: "Smoky Grey" },
  { id: "9", color: "#2F2F2F", name: "Midnight Black" },
];

// Multi-color pearl palette (cute pastels)
const PEARL_COLORS = [
  "#FF85A1","#FFB3C6","#FF6B9D","#FFC0D0",
  "#A07BE0","#C060F5","#7B40D8","#D070FF",
  "#3ECFAA","#20B090","#60E0C0","#00C8A0",
  "#FF9A5C","#FF7030","#FFB870","#FF8040",
  "#5BA8FF","#3080FF","#80C0FF","#2860E0",
  "#E055C0","#FF40A0","#C030A0","#FF70D0",
];

// Quick-add palette
const QUICK_PALETTE = [
  "#FF6B9D","#A07BE0","#3ECFAA","#FF9A5C","#5BA8FF","#E055C0",
  "#40D47A","#FFD044","#B07FFF","#FF5757","#54AAFF","#FF4F9A",
  "#FFD700","#FFFFFF","#111111","#FF3CAC","#2ECC71","#E74C3C",
];

// ─── Easing ───────────────────────────────────────────────────────────────────
function easeOutQuint(t: number) { return 1 - Math.pow(1 - t, 5); }

// ─── Color helpers ────────────────────────────────────────────────────────────
function hex2rgb(h: string): [number,number,number] {
  const x=h.replace("#","");
  return [parseInt(x.slice(0,2),16),parseInt(x.slice(2,4),16),parseInt(x.slice(4,6),16)];
}
function lighten(hex:string,a:number){
  try{const[r,g,b]=hex2rgb(hex);return `rgb(${Math.min(255,r+255*a)},${Math.min(255,g+255*a)},${Math.min(255,b+255*a)})`;}catch{return hex;}
}
function darken(hex:string,a:number){
  try{const[r,g,b]=hex2rgb(hex);return `rgb(${Math.max(0,r-255*a)},${Math.max(0,g-255*a)},${Math.max(0,b-255*a)})`;}catch{return hex;}
}
function isLight(hex:string){
  try{const[r,g,b]=hex2rgb(hex);return(r*0.299+g*0.587+b*0.114)>186;}catch{return false;}
}

// ─── Cute wheel drawing ───────────────────────────────────────────────────────

function drawWheel(canvas: HTMLCanvasElement, slices: ColorSlice[], rot: number, speed: number, size = CS) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const S=size, cx=S/2, cy=S/2, R=S/2-26;
  const n=slices.length, sa=(2*Math.PI)/n;
  ctx.clearRect(0,0,S,S);

  // ── Soft pink drop shadow behind whole wheel ───────────────────────────────
  ctx.save();
  ctx.shadowBlur=55; ctx.shadowColor="rgba(255,80,150,0.55)";
  ctx.beginPath(); ctx.arc(cx,cy,R+26,0,2*Math.PI);
  ctx.fillStyle="#ff75aa"; ctx.fill();
  ctx.restore();

  // ── Outer platform ring — pink only ────────────────────────────────────────
  const pinkRing=ctx.createRadialGradient(cx,cy,R,cx,cy,R+26);
  pinkRing.addColorStop(0,"#ff9ec8"); pinkRing.addColorStop(0.5,"#ff70a0"); pinkRing.addColorStop(1,"#ff4d88");
  ctx.beginPath(); ctx.arc(cx,cy,R+26,0,2*Math.PI);
  ctx.fillStyle=pinkRing; ctx.fill();
  ctx.beginPath(); ctx.arc(cx,cy,R+26,0,2*Math.PI);
  ctx.lineWidth=3; ctx.strokeStyle="#ff4d88"; ctx.stroke();

  // ── White accent dots on the pink ring ─────────────────────────────────────
  for(let i=0;i<n;i++){
    const a=rot+i*sa;
    const dx=cx+Math.cos(a)*(R+18), dy=cy+Math.sin(a)*(R+18);
    ctx.beginPath(); ctx.arc(dx,dy,5,0,2*Math.PI);
    ctx.fillStyle="#ffffff"; ctx.fill();
    ctx.beginPath(); ctx.arc(dx,dy,3,0,2*Math.PI);
    ctx.fillStyle=slices[i].color; ctx.fill();
  }

  // ── Small ♡ at mid-segment on the pink ring ────────────────────────────────
  ctx.font=`${Math.max(10,R*0.055)}px serif`;
  ctx.textAlign="center"; ctx.textBaseline="middle";
  for(let i=0;i<n;i++){
    const a=rot+(i+0.5)*sa;
    const hx=cx+Math.cos(a)*(R+18), hy=cy+Math.sin(a)*(R+18);
    ctx.save(); ctx.globalAlpha=0.65;
    ctx.fillStyle="#fff"; ctx.fillText("♡",hx,hy);
    ctx.globalAlpha=1; ctx.restore();
  }

  // ── Light spacer ring ─────────────────────────────────────────────────────
  ctx.beginPath(); ctx.arc(cx,cy,R+6,0,2*Math.PI);
  ctx.fillStyle="#ffe0f0"; ctx.fill();

  // ── Segments ──────────────────────────────────────────────────────────────
  for(let i=0;i<n;i++){
    const s=slices[i], a0=rot+i*sa, a1=rot+(i+1)*sa;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,R,a0,a1); ctx.closePath();

    // Radial gradient on each segment (more saturated, less washed-out)
    const gr=ctx.createRadialGradient(cx,cy,0,cx,cy,R);
    gr.addColorStop(0, lighten(s.color,0.28));
    gr.addColorStop(0.5, s.color);
    gr.addColorStop(1, darken(s.color,0.18));
    ctx.fillStyle=gr; ctx.fill();

    // Thin white divider
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,R,a0,a1); ctx.closePath();
    ctx.lineWidth=2.5; ctx.strokeStyle="rgba(255,255,255,0.85)"; ctx.stroke();
  }

  // ── Cute shimmer sparkles on segments when spinning ───────────────────────
  if(speed>0.04){
    const sparkCols=["#ff4080","#9040e0","#20c090","#ff8020","#4090ff"];
    for(let i=0;i<16;i++){
      const a=rot*3+(i*Math.PI*2)/16;
      const x=cx+Math.cos(a)*(R*0.7), y=cy+Math.sin(a)*(R*0.7);
      ctx.beginPath(); ctx.arc(x,y,2,0,2*Math.PI);
      ctx.fillStyle=sparkCols[i%sparkCols.length];
      ctx.globalAlpha=Math.min(1,speed*2)*Math.abs(Math.sin(rot*6+i));
      ctx.fill(); ctx.globalAlpha=1;
    }
  }

  // ── Inner shadow ring ─────────────────────────────────────────────────────
  const innerShadow=ctx.createRadialGradient(cx,cy,R*0.17,cx,cy,R*0.25);
  innerShadow.addColorStop(0,"rgba(255,180,210,0.0)");
  innerShadow.addColorStop(1,"rgba(255,150,185,0.25)");
  ctx.beginPath(); ctx.arc(cx,cy,R*0.25,0,2*Math.PI);
  ctx.fillStyle=innerShadow; ctx.fill();

  // ── Hub ───────────────────────────────────────────────────────────────────
  const hR=R*0.19;

  // Shadow
  ctx.save(); ctx.shadowBlur=14; ctx.shadowColor="rgba(255,130,170,0.35)";
  ctx.beginPath(); ctx.arc(cx,cy,hR+2,0,2*Math.PI);
  ctx.fillStyle="#fff"; ctx.fill(); ctx.restore();

  // White hub body (logo rendered as sharp HTML overlay on top)
  ctx.beginPath(); ctx.arc(cx,cy,hR,0,2*Math.PI);
  ctx.fillStyle="#ffffff"; ctx.fill();

  // Hub border
  ctx.beginPath(); ctx.arc(cx,cy,hR,0,2*Math.PI);
  ctx.lineWidth=2.5; ctx.strokeStyle="rgba(66,133,244,0.95)"; ctx.stroke();
}

// ─── Confetti ─────────────────────────────────────────────────────────────────

function makeParticles(W: number): Particle[] {
  return Array.from({length:220},()=>({
    x:Math.random()*W, y:-30-Math.random()*280,
    vx:(Math.random()-0.5)*9, vy:2+Math.random()*5,
    r:Math.random()*360, rs:(Math.random()-0.5)*10,
    color:PEARL_COLORS[Math.floor(Math.random()*PEARL_COLORS.length)],
    size:6+Math.random()*10, op:0.9,
    shape:(["rect","circle","dot"] as const)[Math.floor(Math.random()*3)],
  }));
}

function tickParticles(ctx:CanvasRenderingContext2D, ps:Particle[], W:number, H:number):Particle[]{
  ctx.clearRect(0,0,W,H);
  const alive:Particle[]=[];
  for(const p of ps){
    p.x+=p.vx; p.y+=p.vy; p.vy+=0.13; p.vx*=0.997;
    p.r+=p.rs; p.op-=0.004;
    if(p.op<=0||p.y>H+20) continue;
    alive.push(p);
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate((p.r*Math.PI)/180);
    ctx.globalAlpha=p.op; ctx.fillStyle=p.color;
    if(p.shape==="rect"){ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);}
    else if(p.shape==="circle"){ctx.beginPath();ctx.arc(0,0,p.size/2,0,2*Math.PI);ctx.fill();}
    else{ctx.beginPath();ctx.arc(0,0,p.size/3,0,2*Math.PI);ctx.fill();}
    ctx.restore();
  }
  return alive;
}

// ─── Component ────────────────────────────────────────────────────────────────

const CS = 500;

function setupHiDPICanvas(canvas: HTMLCanvasElement, displaySize: number) {
  const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);
  canvas.width = Math.round(displaySize * dpr);
  canvas.height = Math.round(displaySize * dpr);
  canvas.style.width = `${displaySize}px`;
  canvas.style.height = `${displaySize}px`;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return displaySize;
}

function calcWheelSize(w: number, h: number, fullscreen: boolean) {
  const uiOverhead = fullscreen ? 108 : 176;
  const frameScale = 1.136 + 0.08;
  const byW = w - 32;
  const byH = h - uiOverhead;
  const maxWheel = Math.min(byW / frameScale, byH / frameScale);
  return Math.max(220, Math.min(520, Math.floor(maxWheel * 0.96)));
}

export default function SpinnerPage() {
  const wheelRef  = useRef<HTMLCanvasElement>(null);
  const confRef   = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number>(0);
  const cAnimRef  = useRef<number>(0);
  const rotRef    = useRef(0);
  const pRef      = useRef<Particle[]>([]);
  const audioRef  = useRef<AudioContext|null>(null);
  const mainRef   = useRef<HTMLElement>(null);

  const [slices,   setSlices]  = useState<ColorSlice[]>(DEFAULT_SLICES);
  const slicesRef = useRef(DEFAULT_SLICES);
  useEffect(()=>{slicesRef.current=slices;},[slices]);

  const [wheelSize, setWheelSize] = useState(400);

  const [spinning, setSpinning]= useState(false);
  const [winner,   setWinner]  = useState<ColorSlice|null>(null);
  const [showWin,  setShowWin] = useState(false);
  const [eggOpen,  setEggOpen] = useState(false);
  const [muted,    setMuted]   = useState(false);
  const [isFS,     setIsFS]    = useState(false);
  const [pearls,   setPearls]  = useState<{x:number;y:number;size:number;delay:number;color:string}[]>([]);

  // Spawn multi-color pearls when egg opens
  useEffect(()=>{
    if(eggOpen){
      setPearls(Array.from({length:24},(_,i)=>{
        const angle=(i/24)*360+(Math.random()-0.5)*14;
        const dist=58+Math.random()*60;
        return {
          x:Math.cos(angle*Math.PI/180)*dist,
          y:Math.sin(angle*Math.PI/180)*dist-20,
          size:9+Math.random()*10,
          delay:i*0.026+Math.random()*0.03,
          color:PEARL_COLORS[Math.floor(Math.random()*PEARL_COLORS.length)],
        };
      }));
    } else { setPearls([]); }
  },[eggOpen]);

  // ── Fullscreen ──────────────────────────────────────────────────────────────
  const enterFS=useCallback(async()=>{
    const el=document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
    try{
      if(el.requestFullscreen) await el.requestFullscreen();
      else if(el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      else setIsFS(true);
    }catch{setIsFS(true);}
  },[]);
  const exitFS=useCallback(async()=>{
    setIsFS(false);
    const doc=document as Document & { webkitExitFullscreen?: () => Promise<void> };
    try{
      if(document.fullscreenElement) await document.exitFullscreen();
      else if(doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
    }catch{/* ignore */}
  },[]);
  useEffect(()=>{
    const fn=()=>{
      const native=!!(document.fullscreenElement
        ||(document as Document&{webkitFullscreenElement?:Element}).webkitFullscreenElement);
      setIsFS(native);
    };
    document.addEventListener("fullscreenchange",fn);
    document.addEventListener("webkitfullscreenchange",fn);
    return ()=>{
      document.removeEventListener("fullscreenchange",fn);
      document.removeEventListener("webkitfullscreenchange",fn);
    };
  },[]);
  useEffect(()=>{
    document.documentElement.classList.toggle("spinner-fullscreen",isFS);
    return ()=>document.documentElement.classList.remove("spinner-fullscreen");
  },[isFS]);
  useEffect(()=>{
    document.documentElement.classList.add("spinner-page");
    return ()=>document.documentElement.classList.remove("spinner-page");
  },[]);

  // ── Responsive wheel size (iPad / tablet friendly) ───────────────────────
  const redrawWheel=useCallback((size:number)=>{
    if(!wheelRef.current)return;
    setupHiDPICanvas(wheelRef.current,size);
    drawWheel(wheelRef.current,slicesRef.current,rotRef.current,0,size);
  },[]);

  useEffect(()=>{
    const el=mainRef.current;
    if(!el)return;
    const measure=()=>{
      const {width,height}=el.getBoundingClientRect();
      setWheelSize(calcWheelSize(width,height,isFS));
    };
    measure();
    const ro=new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize",measure);
    window.addEventListener("orientationchange",measure);
    return ()=>{ro.disconnect();window.removeEventListener("resize",measure);window.removeEventListener("orientationchange",measure);};
  },[isFS]);

  useEffect(()=>{redrawWheel(wheelSize);},[wheelSize,slices,redrawWheel]);

  // ── Audio ───────────────────────────────────────────────────────────────────
  const ac=useCallback(()=>{
    if(!audioRef.current)
      audioRef.current=new(window.AudioContext||(window as unknown as{webkitAudioContext:typeof AudioContext}).webkitAudioContext)();
    return audioRef.current;
  },[]);

  // ── Tick: layered noise burst + tonal ping (real ratchet feel) ────────────
  const playTick=useCallback((freq:number)=>{
    if(muted)return;
    try{
      const a=ac(), now=a.currentTime;

      // Noise transient — filtered white noise like a real clicker
      const nLen=Math.floor(a.sampleRate*0.028);
      const nBuf=a.createBuffer(1,nLen,a.sampleRate);
      const nd=nBuf.getChannelData(0);
      for(let i=0;i<nLen;i++) nd[i]=(Math.random()*2-1)*Math.exp(-i/(a.sampleRate*0.006));
      const nSrc=a.createBufferSource();
      const nFilt=a.createBiquadFilter();
      const nGain=a.createGain();
      nSrc.buffer=nBuf; nFilt.type="bandpass"; nFilt.frequency.value=freq*1.6; nFilt.Q.value=1.8;
      nSrc.connect(nFilt); nFilt.connect(nGain); nGain.connect(a.destination);
      nGain.gain.setValueAtTime(0.38,now); nGain.gain.exponentialRampToValueAtTime(0.001,now+0.028);
      nSrc.start(now);

      // Tonal ping on top
      const o=a.createOscillator(), g=a.createGain();
      o.connect(g); g.connect(a.destination);
      o.type="triangle"; o.frequency.value=freq;
      g.gain.setValueAtTime(0.22,now); g.gain.exponentialRampToValueAtTime(0.001,now+0.055);
      o.start(now); o.stop(now+0.055);
    }catch{/*ignore*/}
  },[muted,ac]);

  // ── Surprise: C-major arpeggio → final chord + sparkle shimmer ────────────
  const playSurprise=useCallback(()=>{
    if(muted)return;
    try{
      const a=ac();
      // Rising arpeggio
      const arp:[number,number,OscillatorType,number,number][]=[
        [261.63,0.00,"triangle",0.30,0.22],
        [329.63,0.08,"triangle",0.30,0.22],
        [392.00,0.16,"triangle",0.30,0.22],
        [523.25,0.24,"sine",    0.34,0.26],
        [659.25,0.33,"sine",    0.34,0.26],
        [783.99,0.41,"sine",    0.36,0.30],
        [1046.5,0.49,"sine",    0.34,0.28],
      ];
      arp.forEach(([f,t,type,gv,dur])=>{
        const o=a.createOscillator(),g=a.createGain();
        o.connect(g); g.connect(a.destination);
        o.type=type; o.frequency.value=f;
        const st=a.currentTime+t;
        g.gain.setValueAtTime(0,st); g.gain.linearRampToValueAtTime(gv,st+0.03);
        g.gain.setValueAtTime(gv,st+dur*0.55); g.gain.exponentialRampToValueAtTime(0.001,st+dur);
        o.start(st); o.stop(st+dur);
      });
      // Final resolution chord
      [[523.25,0.22],[659.25,0.22],[783.99,0.22],[1046.5,0.18]].forEach(([f,gv])=>{
        const o=a.createOscillator(),g=a.createGain();
        o.connect(g); g.connect(a.destination);
        o.type="sine"; o.frequency.value=f;
        const st=a.currentTime+0.60;
        g.gain.setValueAtTime(0,st); g.gain.linearRampToValueAtTime(gv,st+0.04);
        g.gain.exponentialRampToValueAtTime(0.001,st+0.65);
        o.start(st); o.stop(st+0.65);
      });
      // Sparkle shimmer on top
      [2093,2637,3136].forEach((f,i)=>{
        const o=a.createOscillator(),g=a.createGain();
        o.connect(g); g.connect(a.destination);
        o.type="sine"; o.frequency.value=f;
        const st=a.currentTime+0.58+i*0.07;
        g.gain.setValueAtTime(0.14,st); g.gain.exponentialRampToValueAtTime(0.001,st+0.28);
        o.start(st); o.stop(st+0.28);
      });
    }catch{/*ignore*/}
  },[muted,ac]);

  // ── Crack: snap transient + low thud + secondary micro-crack ─────────────
  const playCrack=useCallback(()=>{
    if(muted)return;
    try{
      const a=ac(), now=a.currentTime;

      // High snap — filtered noise
      const snapLen=Math.floor(a.sampleRate*0.055);
      const snapBuf=a.createBuffer(1,snapLen,a.sampleRate);
      const sd=snapBuf.getChannelData(0);
      for(let i=0;i<snapLen;i++) sd[i]=(Math.random()*2-1)*Math.exp(-i/(a.sampleRate*0.011));
      const snapSrc=a.createBufferSource(), snapFilt=a.createBiquadFilter(), snapGain=a.createGain();
      snapFilt.type="highpass"; snapFilt.frequency.value=1400;
      snapSrc.buffer=snapBuf; snapSrc.connect(snapFilt); snapFilt.connect(snapGain); snapGain.connect(a.destination);
      snapGain.gain.value=0.70; snapSrc.start(now);

      // Low thud — pitch-dropping sine
      const o=a.createOscillator(), g=a.createGain();
      o.connect(g); g.connect(a.destination);
      o.type="sine"; o.frequency.setValueAtTime(130,now); o.frequency.exponentialRampToValueAtTime(38,now+0.13);
      g.gain.setValueAtTime(0.50,now); g.gain.exponentialRampToValueAtTime(0.001,now+0.16);
      o.start(now); o.stop(now+0.16);

      // Secondary micro-crack 80 ms later
      setTimeout(()=>{
        try{
          const a2=ac(), n2=a2.currentTime;
          const b2=a2.createBuffer(1,Math.floor(a2.sampleRate*0.035),a2.sampleRate);
          const d2=b2.getChannelData(0);
          for(let i=0;i<d2.length;i++) d2[i]=(Math.random()*2-1)*Math.exp(-i/(a2.sampleRate*0.007));
          const s2=a2.createBufferSource(),g2=a2.createGain();
          s2.buffer=b2; s2.connect(g2); g2.connect(a2.destination);
          g2.gain.value=0.38; s2.start(n2);
        }catch{/*ignore*/}
      },80);
    }catch{/*ignore*/}
  },[muted,ac]);

  // ── Confetti ────────────────────────────────────────────────────────────────
  const stopConf=useCallback(()=>{
    cancelAnimationFrame(cAnimRef.current);
    const c=confRef.current;c?.getContext("2d")?.clearRect(0,0,c.width,c.height);
    pRef.current=[];
  },[]);

  const startConf=useCallback(()=>{
    const c=confRef.current;if(!c)return;
    c.width=window.innerWidth;c.height=window.innerHeight;
    pRef.current=makeParticles(c.width);
    const go=()=>{
      const ctx=c.getContext("2d");
      if(!ctx||pRef.current.length===0){ctx?.clearRect(0,0,c.width,c.height);return;}
      pRef.current=tickParticles(ctx,pRef.current,c.width,c.height);
      cAnimRef.current=requestAnimationFrame(go);
    };
    cAnimRef.current=requestAnimationFrame(go);
  },[]);

  // ── Spin ────────────────────────────────────────────────────────────────────
  const spin=useCallback(()=>{
    if(spinning||slices.length<2)return;
    setSpinning(true);setWinner(null);setShowWin(false);setEggOpen(false);stopConf();

    const n=slices.length,segA=(2*Math.PI)/n;
    const start=rotRef.current;
    const total=((5+Math.random()*6)*2*Math.PI)+(Math.random()*2*Math.PI);
    const dur=4500+Math.random()*2200;
    const t0=performance.now();
    let lastTick=start;

    const go=(now:number)=>{
      const el=now-t0,t=Math.min(el/dur,1);
      const cur=start+total*easeOutQuint(t);
      rotRef.current=cur;
      if(cur-lastTick>=segA){lastTick=cur;playTick(300+(1-t)*700);}
      if(wheelRef.current){
        setupHiDPICanvas(wheelRef.current,wheelSize);
        drawWheel(wheelRef.current,slices,cur,1-t,wheelSize);
      }
      if(t<1){animRef.current=requestAnimationFrame(go);return;}

      rotRef.current=start+total;
      if(wheelRef.current){
        setupHiDPICanvas(wheelRef.current,wheelSize);
        drawWheel(wheelRef.current,slices,start+total,0,wheelSize);
      }

      const norm=(((-(Math.PI/2))-(start+total))%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
      const win=slices[Math.floor(norm/segA)%n];
      setSpinning(false);setWinner(win);
      setTimeout(()=>{playCrack();setShowWin(true);},300);
      setTimeout(()=>{setEggOpen(true);playSurprise();startConf();},900);
    };
    animRef.current=requestAnimationFrame(go);
  },[spinning,slices,wheelSize,playTick,playCrack,playSurprise,startConf,stopConf]);

  useEffect(()=>()=>{cancelAnimationFrame(animRef.current);cancelAnimationFrame(cAnimRef.current);},[]);

  // ── CRUD ────────────────────────────────────────────────────────────────────
  const addSlice=()=>setSlices(p=>[...p,{
    id:Date.now().toString(),
    color:QUICK_PALETTE[p.length%QUICK_PALETTE.length],
    name:"New Color",
  }]);
  const removeSlice=(id:string)=>{if(slices.length>2)setSlices(p=>p.filter(s=>s.id!==id));};
  const updateColor=(id:string,color:string)=>setSlices(p=>p.map(s=>s.id===id?{...s,color}:s));
  const reset=()=>{
    cancelAnimationFrame(animRef.current);rotRef.current=0;
    setSlices(DEFAULT_SLICES);setSpinning(false);
    setWinner(null);setShowWin(false);setEggOpen(false);stopConf();
    setTimeout(()=>{if(wheelRef.current){setupHiDPICanvas(wheelRef.current,wheelSize);drawWheel(wheelRef.current,DEFAULT_SLICES,0,0,wheelSize);}},50);
  };

  // ─────────────────────────────────────────────────────────────────────────────

  const hubSize = Math.round((wheelSize - 52) * 0.19);
  const ringInner = Math.round(wheelSize * 1.072);
  const ringOuter = Math.round(wheelSize * 1.136);
  const framePad = Math.max(20, Math.round(wheelSize * 0.08));
  const frameSize = ringOuter + framePad;
  const pointerW = Math.max(10, Math.round(wheelSize * 0.028));
  const pointerH = Math.max(20, Math.round(wheelSize * 0.056));

  return (
    <div className={cn(
      "relative flex w-full flex-col overflow-hidden",
      isFS ? "fixed inset-0 z-50 h-[100dvh] min-h-[100dvh] w-screen" : "h-full min-h-0"
    )}
      style={{ background:"linear-gradient(135deg,#ffd6e8 0%,#e8d0ff 45%,#cce0ff 100%)" }}>

      {/* ── Cute background blobs ──────────────────────────────────────────── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[-8%] left-[-4%] h-[500px] w-[500px] rounded-full blur-[100px] opacity-75"
          style={{ background:"radial-gradient(circle,#ff85b4,transparent 70%)", animation:"spOrb1 14s ease-in-out infinite alternate" }}/>
        <div className="absolute bottom-[-12%] right-[-6%] h-[550px] w-[550px] rounded-full blur-[110px] opacity-65"
          style={{ background:"radial-gradient(circle,#c080ff,transparent 70%)", animation:"spOrb2 17s ease-in-out infinite alternate" }}/>
        <div className="absolute top-[40%] right-[5%] h-[350px] w-[350px] rounded-full blur-[85px] opacity-60"
          style={{ background:"radial-gradient(circle,#70b0ff,transparent 70%)", animation:"spOrb3 10s ease-in-out infinite alternate" }}/>
        <div className="absolute top-[20%] left-[45%] h-[280px] w-[280px] rounded-full blur-[80px] opacity-55"
          style={{ background:"radial-gradient(circle,#40d4a0,transparent 70%)", animation:"spOrb4 12s ease-in-out 2s infinite alternate" }}/>
      </div>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className={cn("relative z-10 shrink-0 flex items-center justify-between px-4 py-2 md:px-5 md:py-3",isFS&&"hidden")}
        style={{ borderBottom:"1px solid rgba(255,120,180,0.35)", background:"rgba(255,200,230,0.55)", backdropFilter:"blur(20px)" }}>
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl flex items-center justify-center text-xl shadow-lg"
            style={{ background:"linear-gradient(135deg,#ffb3c6,#c9b8f5)", boxShadow:"0 4px 16px rgba(255,150,185,0.4)" }}>
            🎡
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight"
              style={{ background:"linear-gradient(90deg,#ff6b9d,#a085d4,#60a0ff)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              Color Spin Wheel ✨
            </h1>
            <p className="text-[10px] text-pink-400/70">Spin to discover your lucky color 🌸</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={()=>setMuted(m=>!m)}
            className="h-8 w-8 rounded-xl flex items-center justify-center transition-all hover:scale-110"
            style={{ background:"rgba(255,80,155,0.25)", border:"1px solid rgba(255,80,155,0.5)", color:"#a00050" }}>
            {muted?<VolumeX className="h-4 w-4"/>:<Volume2 className="h-4 w-4"/>}
          </button>
          <button onClick={isFS?exitFS:enterFS}
            className="h-8 w-8 rounded-xl flex items-center justify-center transition-all hover:scale-110"
            style={{ background:"rgba(150,80,240,0.2)", border:"1px solid rgba(150,80,240,0.45)", color:"#7020b0" }}>
            {isFS?<Minimize2 className="h-4 w-4"/>:<Maximize2 className="h-4 w-4"/>}
          </button>
          <button onClick={reset}
            className="flex h-8 items-center gap-1.5 rounded-xl px-3 text-xs font-medium transition-all hover:scale-105"
            style={{ background:"rgba(255,80,155,0.2)", border:"1px solid rgba(255,80,155,0.45)", color:"#a00050" }}>
            <RotateCcw className="h-3.5 w-3.5"/> Reset
          </button>
        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex min-h-0 flex-1 overflow-hidden">

        {/* ── Left panel (desktop only — hidden on iPad) ──────────────────── */}
        <aside className={cn("hidden xl:flex w-52 shrink-0 flex-col overflow-hidden",isFS&&"!hidden")}
          style={{ borderRight:"1px solid rgba(255,120,180,0.3)", background:"rgba(255,185,220,0.45)", backdropFilter:"blur(20px)" }}>

          <div className="flex items-center justify-between p-4 pb-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-pink-400/80">
              Colors <span className="text-purple-400">({slices.length})</span>
            </p>
            <button onClick={addSlice}
              className="flex h-7 items-center gap-1 rounded-xl px-2.5 text-[10px] font-bold transition-all hover:scale-105"
              style={{ background:"rgba(255,80,155,0.2)", border:"1px solid rgba(255,80,155,0.5)", color:"#cc0060" }}>
              <Plus className="h-3 w-3"/> Add
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1.5"
            style={{ scrollbarWidth:"thin", scrollbarColor:"rgba(255,180,210,0.3) transparent" }}>
            {slices.map(s=>(
              <div key={s.id}
                className="group flex items-center gap-2.5 rounded-2xl p-2.5 transition-all"
                style={{ background:"rgba(255,210,235,0.65)", border:"1px solid rgba(255,130,185,0.3)" }}
                onMouseEnter={e=>(e.currentTarget.style.background="rgba(255,190,225,0.85)")}
                onMouseLeave={e=>(e.currentTarget.style.background="rgba(255,210,235,0.65)")}>
                <label className="relative h-8 w-8 shrink-0 cursor-pointer">
                  <div className="h-8 w-8 rounded-xl border-2 transition-all hover:scale-110"
                    style={{ backgroundColor:s.color, borderColor:"rgba(255,255,255,0.8)", boxShadow:`0 2px 8px ${s.color}60` }}/>
                  <input type="color" value={s.color} onChange={e=>updateColor(s.id,e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"/>
                </label>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold truncate text-gray-700">{s.name}</div>
                  <div className="text-[10px] font-mono uppercase text-gray-400">{s.color}</div>
                </div>
                <button onClick={()=>removeSlice(s.id)} disabled={slices.length<=2}
                  className="h-6 w-6 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:scale-110 disabled:opacity-0 text-pink-400 hover:text-red-400">
                  <Trash2 className="h-3.5 w-3.5"/>
                </button>
              </div>
            ))}
          </div>

          <div className="p-3 pt-0">
            <div className="rounded-2xl p-3" style={{ background:"rgba(255,185,220,0.5)", border:"1px solid rgba(255,130,185,0.35)" }}>
              <p className="text-[9px] font-bold uppercase tracking-widest text-pink-400/70 mb-2.5">Quick Add 🎨</p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PALETTE.map(c=>(
                  <button key={c} title={c}
                    onClick={()=>setSlices(p=>[...p,{id:Date.now().toString()+"_"+c,color:c,name:c}])}
                    className="h-6 w-6 rounded-full border-2 transition-all hover:scale-125"
                    style={{ backgroundColor:c, borderColor:"rgba(255,255,255,0.8)", boxShadow:`0 0 5px ${c}50` }}/>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* ── Main wheel area ─────────────────────────────────────────────── */}
        <main ref={mainRef} className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 overflow-hidden px-3 py-2 md:gap-3 md:px-4 md:py-3 relative">

          {/* Fullscreen floating controls */}
          {isFS&&(
            <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
              <button onClick={()=>setMuted(m=>!m)}
                className="h-9 w-9 rounded-2xl flex items-center justify-center transition-all hover:scale-110 backdrop-blur-xl"
                style={{ background:"rgba(255,155,205,0.55)", border:"1px solid rgba(255,100,170,0.45)", color:"#7a0040" }}>
                {muted?<VolumeX className="h-4 w-4"/>:<Volume2 className="h-4 w-4"/>}
              </button>
              <button onClick={exitFS}
                className="flex h-9 items-center gap-2 rounded-2xl px-3.5 text-xs font-semibold backdrop-blur-xl transition-all hover:scale-105"
                style={{ background:"rgba(255,155,205,0.65)", border:"1px solid rgba(255,100,170,0.45)", color:"#7a0040" }}>
                <Minimize2 className="h-4 w-4"/> Exit
              </button>
            </div>
          )}

          {/* Floating cute emojis — desktop only */}
          {["🌸","💎","⭐","🦋","💝","🌈","🍀","✨","🎀","💫"].map((em,i)=>(
            <span key={i} className="absolute pointer-events-none select-none text-xl hidden lg:block"
              style={{ top:`${7+(i*9.7)%84}%`, left:`${3+(i*11.3)%93}%`,
                opacity:0.45+(i%3)*0.1,
                animation:`spFloat ${3.5+(i%4)*0.7}s ease-in-out ${i*0.4}s infinite alternate` }}>{em}</span>
          ))}

          {/* Status pill */}
          <div className="shrink-0 flex items-center gap-2 rounded-full px-3 py-1 text-xs md:px-4 md:py-1.5 md:text-sm font-medium"
            style={{ background:"rgba(255,160,210,0.45)", border:"1px solid rgba(255,100,170,0.45)", color:"#9d1a5e", backdropFilter:"blur(10px)" }}>
            {spinning
              ? <><span className="h-2 w-2 rounded-full bg-pink-400 animate-pulse"/>Spinning your destiny…</>
              : winner
              ? <><span className="h-3 w-3 rounded-full border border-pink-200 shrink-0" style={{background:winner.color}}/><span className="text-gray-600">{winner.name}!</span></>
              : <>🎨 <span className="text-gray-500">Spin to reveal the Lucky Egg</span></>}
          </div>

          {/* Wheel with pointer */}
          <div className="relative shrink-0 overflow-visible"
            style={{ width: frameSize, height: frameSize }}>
            {/* Canvas + rings share one centered box — sizes scale with wheelSize */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ width: wheelSize, height: wheelSize }}>
              {/* Glow rings — positioned from center without transform (avoids pulse drift) */}
              <div className="absolute rounded-full pointer-events-none sp-glow-inner"
                style={{
                  width: ringInner, height: ringInner,
                  left: `calc(50% - ${ringInner / 2}px)`,
                  top: `calc(50% - ${ringInner / 2}px)`,
                  border: `${Math.max(1.5, wheelSize * 0.004)}px solid rgba(255,100,160,0.65)`,
                  boxShadow: `0 0 ${Math.round(wheelSize * 0.05)}px rgba(255,80,150,0.3)`,
                }}/>
              <div className="absolute rounded-full pointer-events-none sp-glow-outer"
                style={{
                  width: ringOuter, height: ringOuter,
                  left: `calc(50% - ${ringOuter / 2}px)`,
                  top: `calc(50% - ${ringOuter / 2}px)`,
                  border: `${Math.max(1, wheelSize * 0.002)}px solid rgba(255,150,190,0.45)`,
                  boxShadow: `0 0 ${Math.round(wheelSize * 0.035)}px rgba(255,100,160,0.2)`,
                }}/>

              {/* Pink pointer */}
              <div className="absolute left-1/2 z-20 -translate-x-1/2 pointer-events-none"
                style={{ top: -pointerH / 2 }}>
                <div style={{ width: 0, height: 0,
                  borderLeft: `${pointerW}px solid transparent`,
                  borderRight: `${pointerW}px solid transparent`,
                  borderTop: `${pointerH}px solid #ff6b9d`,
                  filter: "drop-shadow(0 0 10px rgba(255,107,157,0.8)) drop-shadow(0 4px 6px rgba(0,0,0,0.15))" }}/>
                <div style={{
                  width: pointerW * 2, height: Math.max(3, wheelSize * 0.008),
                  background: "linear-gradient(90deg,transparent,#ffb3c6,transparent)",
                  margin: "-1px auto 0", opacity: 0.7,
                }}/>
              </div>

              <canvas ref={wheelRef} width={CS} height={CS} className="relative z-10 block rounded-full"
                style={{
                  width: wheelSize, height: wheelSize,
                  filter: spinning
                    ? `drop-shadow(0 0 ${Math.round(wheelSize * 0.08)}px rgba(255,80,140,0.75))`
                    : `drop-shadow(0 0 ${Math.round(wheelSize * 0.056)}px rgba(255,80,140,0.45))`,
                }}/>

              {/* Sharp SVG logo overlay — centered on canvas hub */}
              <div className="absolute left-1/2 top-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white pointer-events-none"
                style={{ width: hubSize, height: hubSize,
                  boxShadow: "0 0 0 2px rgba(66,133,244,0.95)" }}>
                <img src="/logo.svg" alt="" draggable={false}
                  className="block object-contain object-center rounded-full"
                  style={{ width: hubSize * 0.82, height: hubSize * 0.82 }}/>
              </div>
            </div>
          </div>

          {/* Spin button */}
          <button onClick={spin} disabled={spinning}
            className="relative shrink-0 overflow-hidden rounded-3xl font-extrabold select-none transition-all duration-200"
            style={{ padding:"14px 40px", fontSize:"1rem", cursor:spinning?"not-allowed":"pointer",
              background:spinning
                ?"rgba(200,180,200,0.3)"
                :"linear-gradient(135deg,#ff85a1 0%,#ff6b9d 40%,#e855a0 75%,#ff85a1 100%)",
              color:spinning?"rgba(150,100,120,0.5)":"#ffffff",
              boxShadow:spinning?"none":"0 0 40px rgba(255,107,157,0.45), 0 8px 24px rgba(255,107,157,0.3), inset 0 1px 0 rgba(255,255,255,0.35)",
              border:"1.5px solid rgba(255,255,255,0.35)",
              transform:spinning?"scale(0.95)":undefined }}
            onMouseEnter={e=>{if(!spinning)e.currentTarget.style.transform="scale(1.06)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform=spinning?"scale(0.95)":"scale(1)";}}>
            {!spinning&&(
              <span className="pointer-events-none absolute inset-0"
                style={{ background:"linear-gradient(105deg,transparent 30%,rgba(255,255,255,0.3) 50%,transparent 70%)", animation:"spShimmer 2.8s ease-in-out infinite" }}/>
            )}
            <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-3xl"
              style={{ background:"rgba(255,255,255,0.2)" }}/>
            <span className="relative z-10 flex items-center gap-2">
              {spinning?"🌀  Spinning…":"🎡  SPIN!"}
            </span>
          </button>
        </main>
      </div>

      {/* ── Color Egg Win Modal ─────────────────────────────────────────────── */}
      {showWin&&winner&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={()=>{setShowWin(false);setEggOpen(false);stopConf();}}>
          <div className="absolute inset-0" style={{ background:"rgba(220,140,185,0.45)", backdropFilter:"blur(22px)" }}/>

          <div className="relative z-10 w-full max-w-xs rounded-[2.5rem] text-center overflow-hidden"
            style={{ background:"linear-gradient(160deg,#ffe0f0,#f5d8ff)", border:`1.5px solid ${winner.color}90`,
              boxShadow:`0 0 80px ${winner.color}50, 0 30px 70px rgba(200,80,140,0.3), inset 0 1px 0 rgba(255,255,255,0.7)` }}
            onClick={e=>e.stopPropagation()}>

            <div className="h-1.5 w-full" style={{ background:`linear-gradient(90deg,transparent,${winner.color},transparent)` }}/>

            <div className="px-8 pt-5 pb-6 relative">

              {/* Floating sparkles in modal */}
              {eggOpen&&["✨","🌸","⭐","💫","🎀"].map((em,i)=>(
                <span key={i} className="absolute pointer-events-none text-base"
                  style={{ top:`${5+(i*17)%50}%`, left:`${(i*20)%85}%`, opacity:0.45,
                    animation:`spFloat ${1.5+i*0.5}s ease-in-out ${i*0.2}s infinite alternate` }}>{em}</span>
              ))}

              {/* ── EGG ──────────────────────────────────────────────────────── */}
              <div className="relative mx-auto mb-4" style={{ width:138, height:178 }}>

                {/* Ground shadow */}
                <div className="absolute pointer-events-none" style={{
                  bottom:-10, left:"12%", width:"76%", height:14,
                  background:"rgba(255,150,180,0.2)", borderRadius:"50%", filter:"blur(8px)" }}/>

                {/* Bottom shell half */}
                <div className="absolute inset-0 pointer-events-none" style={{
                  borderRadius:"50% 50% 50% 50% / 60% 60% 40% 40%",
                  background:`radial-gradient(ellipse at 35% 25%, ${lighten(winner.color,0.42)}, ${winner.color} 55%, ${darken(winner.color,0.2)})`,
                  clipPath:"polygon(0% 50%, 100% 50%, 100% 100%, 0% 100%)",
                  boxShadow: isLight(winner.color)
                    ? `0 6px 20px rgba(0,0,0,0.15), 0 0 0 2px rgba(200,150,170,0.2), inset 0 -6px 12px rgba(0,0,0,0.08)`
                    : `0 6px 24px ${winner.color}55, inset 0 -6px 12px rgba(0,0,0,0.18)`,
                }}>
                  <div style={{ position:"absolute", inset:"0 12% 4% 12%", borderRadius:"0 0 50% 50%",
                    background:`radial-gradient(circle at 50% 30%, ${lighten(winner.color,0.65)}, ${winner.color})`,
                    opacity:eggOpen?0.85:0, transition:"opacity 0.35s 0.25s" }}/>
                </div>

                {/* 24 multi-color pearls */}
                {pearls.map((p,i)=>(
                  <div key={i} className="absolute pointer-events-none" style={{
                    left:"50%", top:"50%",
                    width:p.size, height:p.size, borderRadius:"50%",
                    background:`radial-gradient(circle at 30% 25%, ${lighten(p.color,0.5)}, ${p.color} 55%, ${darken(p.color,0.22)})`,
                    boxShadow:`inset -2px -2px 4px rgba(0,0,0,0.18), inset 3px 2px 5px rgba(255,255,255,0.6), 0 0 6px ${p.color}80`,
                    transform:"translate(-50%,-50%) scale(0)",
                    animation:`pearlFly 1s cubic-bezier(0.34,1.56,0.64,1) ${p.delay}s both`,
                    ["--ex" as string]:`${p.x}px`,
                    ["--ey" as string]:`${p.y}px`,
                    zIndex:10,
                  }}/>
                ))}

                {/* Top shell half — lifts off */}
                <div className="absolute inset-0 pointer-events-none" style={{
                  borderRadius:"50% 50% 50% 50% / 60% 60% 40% 40%",
                  background:`radial-gradient(ellipse at 32% 28%, ${lighten(winner.color,0.58)}, ${lighten(winner.color,0.22)} 45%, ${winner.color})`,
                  clipPath:"polygon(0% 0%, 100% 0%, 100% 50%, 0% 50%)",
                  boxShadow: isLight(winner.color)
                    ? `0 -4px 16px rgba(0,0,0,0.1), 0 0 0 2px rgba(200,150,170,0.18)`
                    : `0 -4px 20px ${winner.color}44`,
                  transformOrigin:"bottom center",
                  animation:eggOpen?"eggLid 0.65s cubic-bezier(0.34,1.56,0.64,1) 0.1s both":undefined,
                  zIndex:3,
                }}>
                  <svg className="absolute bottom-0 left-0 w-full pointer-events-none" height="18" viewBox="0 0 138 18">
                    <path d="M0 14 L12 9 L20 15 L32 4 L42 13 L54 2 L64 11 L74 3 L84 12 L96 4 L108 14 L118 6 L128 13 L138 9"
                      fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M0 14 L12 9 L20 15 L32 4 L42 13 L54 2 L64 11 L74 3 L84 12 L96 4 L108 14 L118 6 L128 13 L138 9"
                      fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.9" strokeLinecap="round"/>
                  </svg>
                  <div style={{ position:"absolute", top:"18%", left:"22%", width:32, height:18, borderRadius:"50%", background:"rgba(255,255,255,0.55)", filter:"blur(5px)" }}/>
                  <div style={{ position:"absolute", top:"14%", left:"62%", width:12, height:8, borderRadius:"50%", background:"rgba(255,255,255,0.7)", filter:"blur(2px)" }}/>
                </div>
              </div>

              {/* Winner text */}
              <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color:winner.color==="white"||isLight(winner.color)?"#ff85a1":winner.color }}>
                ✦ You Won! ✦
              </div>
              <h2 className="mb-2 text-3xl font-black" style={{color:"#7a1050"}}>{winner.name}</h2>
              <div className="mx-auto mb-1 h-3.5 w-20 rounded-full shadow-sm" style={{ background:winner.color, boxShadow:`0 0 14px ${winner.color}90` }}/>
              <p className="mb-1 text-[11px] font-mono uppercase tracking-widest" style={{color:"#c060a0"}}>{winner.color}</p>
              <p className="mb-5 text-sm font-medium" style={{color:"#b04080"}}>Your lucky color has been revealed! 🎨</p>

              <div className="flex gap-3">
                <button onClick={()=>{setShowWin(false);setEggOpen(false);stopConf();spin();}}
                  className="flex-1 rounded-2xl py-3.5 text-sm font-extrabold text-white transition-all hover:scale-[1.03] active:scale-95"
                  style={{ background:"linear-gradient(135deg,#ff85a1,#ff6b9d)", boxShadow:"0 4px 16px rgba(255,107,157,0.4)" }}>
                  Spin Again 🎡
                </button>
                <button onClick={()=>{setShowWin(false);setEggOpen(false);stopConf();}}
                  className="h-12 w-12 rounded-2xl flex items-center justify-center transition-all hover:scale-110 text-lg font-bold"
                  style={{ background:"rgba(255,160,210,0.55)", border:"1px solid rgba(255,100,170,0.5)", color:"#8a1050" }}>
                  ✕
                </button>
              </div>
              {/* <p className="mt-3 text-[10px] font-semibold" style={{color:"#d060a0"}}>Click anywhere to close</p> */}
            </div>

            <div className="h-1 w-full" style={{ background:`linear-gradient(90deg,transparent,${winner.color},transparent)` }}/>
          </div>
        </div>
      )}

      {/* ── Confetti canvas ──────────────────────────────────────────────────── */}
      <canvas ref={confRef} className="pointer-events-none fixed inset-0 z-[60]"
        style={{ width:"100%", height:"100%" }}/>

      {/* ── Keyframes ───────────────────────────────────────────────────────── */}
      <style>{`
        @keyframes spOrb1{from{transform:translate(0,0) scale(1)}to{transform:translate(6%,5%) scale(1.1)}}
        @keyframes spOrb2{from{transform:translate(0,0)}to{transform:translate(-7%,-6%) scale(1.12)}}
        @keyframes spOrb3{from{transform:translate(0,0)}to{transform:translate(-8%,5%)}}
        @keyframes spOrb4{from{transform:translate(0,0)}to{transform:translate(5%,-8%)}}
        @keyframes spFloat{from{transform:translateY(0) rotate(-5deg) scale(1)}to{transform:translateY(-14px) rotate(7deg) scale(1.08)}}
        @keyframes spPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.45;transform:scale(1.02)}}
        .sp-glow-inner{animation:spPulse 3s ease-in-out infinite;transform-origin:center center}
        .sp-glow-outer{animation:spPulse 3s ease-in-out 1.2s infinite;transform-origin:center center}
        html.spinner-fullscreen,html.spinner-fullscreen body{
          background:linear-gradient(135deg,#ffd6e8 0%,#e8d0ff 45%,#cce0ff 100%)!important;
          overflow:hidden!important;height:100%!important;min-height:100dvh!important;
        }
        html.spinner-fullscreen [data-dashboard-sidebar]{display:none!important}
        html.spinner-fullscreen .flex.h-screen.overflow-hidden.bg-background{
          background:transparent!important;height:100dvh!important;min-height:100dvh!important;
        }
        html.spinner-fullscreen main.flex-1{
          max-width:100%;overflow:hidden!important;height:100dvh!important;min-height:100dvh!important;padding:0!important;margin:0!important;
        }
        html.spinner-page main.flex-1{overflow:hidden!important;height:100%;min-height:0}
        @media (min-width:768px) and (max-width:1366px){
          html.spinner-page [data-dashboard-sidebar]{display:none!important}
          html.spinner-page main.flex-1{max-width:100%}
        }
        @keyframes spShimmer{0%{left:-120%}100%{left:220%}}
        @keyframes eggLid{
          0%  {transform:rotate(0deg) translateY(0);opacity:1}
          25% {transform:rotate(-9deg) translateY(-8px);opacity:1}
          60% {transform:rotate(-20deg) translateY(-38px);opacity:1}
          100%{transform:rotate(-26deg) translateY(-72px) scale(0.88);opacity:0}
        }
        @keyframes pearlFly{
          0%  {transform:translate(-50%,-50%) scale(0);opacity:0}
          30% {opacity:1}
          100%{transform:translate(calc(-50% + var(--ex)),calc(-50% + var(--ey))) scale(1);opacity:0}
        }
      `}</style>
    </div>
  );
}
