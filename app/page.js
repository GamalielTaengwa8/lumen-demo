"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Activity, Heart, HeartPulse, Brain, Stethoscope, Pill, Syringe, TestTube,
  Microscope, Dna, Bone, Eye, Thermometer, Droplet, ShieldCheck, AlertTriangle,
  ClipboardList, TrendingUp, TrendingDown, Clock, Calendar, User, Users,
  FlaskConical, Bug, Zap, ScanLine, CheckCircle2, Camera, Upload, X,
  ChevronLeft, ChevronRight, RotateCcw, FileText, ArrowRight, Sparkles, Loader2,
} from "lucide-react";

/* ---------- theme tokens ---------- */
const C = {
  ink: "#0A1E22", sub: "#41585B", bg: "#E9F1F0", surface: "#FFFFFF",
  surfaceAlt: "#F3F9F8", line: "#D4E3E1", teal: "#0E9E96", tealDeep: "#0B6F69",
  mint: "#C9EAE4", coral: "#E24A4A", coralSoft: "#FBE4E4", amber: "#E0902F", amberSoft: "#FBEEDA",
};

const ICONS = {
  activity: Activity, heart: Heart, heartpulse: HeartPulse, pulse: HeartPulse,
  brain: Brain, stethoscope: Stethoscope, pill: Pill, syringe: Syringe,
  testtube: TestTube, microscope: Microscope, dna: Dna, bone: Bone, eye: Eye,
  thermometer: Thermometer, droplet: Droplet, blood: Droplet, lungs: Activity,
  shield: ShieldCheck, alert: AlertTriangle, warning: AlertTriangle,
  clipboard: ClipboardList, "trending-up": TrendingUp, "trending-down": TrendingDown,
  clock: Clock, calendar: Calendar, user: User, users: Users, flask: FlaskConical,
  bug: Bug, zap: Zap, scan: ScanLine, check: CheckCircle2,
};
const getIcon = (n) => ICONS[String(n || "").toLowerCase()] || Activity;

/* ---------- helpers ---------- */
const toBase64 = (file) =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1]);
    r.onerror = () => rej(new Error("Could not read that file."));
    r.readAsDataURL(file);
  });

function humanError(e) {
  const m = String(e && e.message ? e.message : e);
  if (/no slides|Unexpected|JSON|unreadable|couldn't be read/i.test(m))
    return "The engine returned a brief that couldn't be read cleanly. Try again, or use a clearer image.";
  if (/rate|429/i.test(m)) return "The engine is busy right now — give it a moment and retry.";
  if (/verif/i.test(m)) return "Image generation needs API Organization Verification in your OpenAI console.";
  if (/too large|413|payload/i.test(m)) return "That file is too large. Try a smaller image or a single-page PDF.";
  return "Something went wrong: " + m;
}

/* ---------- pulse line signature ---------- */
function PulseLine({ height = 40, color = C.teal, running = true, thin = false }) {
  const beat = "M0 20 H26 l5 0 4 -13 6 26 5 -13 6 0 4 -7 5 14 5 -7 H120";
  return (
    <svg width="100%" height={height} viewBox="0 0 120 40" preserveAspectRatio="none"
      style={{ display: "block" }} aria-hidden="true">
      <path d={beat} fill="none" stroke={color} strokeOpacity={0.18}
        strokeWidth={thin ? 1 : 1.6} vectorEffect="non-scaling-stroke" />
      <path className={running ? "pulse-draw" : ""} d={beat} fill="none" stroke={color}
        strokeWidth={thin ? 1.4 : 2.2} strokeLinecap="round" strokeLinejoin="round"
        vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ---------- slide visuals ---------- */
function StatGrid({ stats = [] }) {
  return (
    <div className="lm-stat-grid">
      {stats.slice(0, 4).map((s, i) => (
        <div key={i} className="lm-anim" style={{ animationDelay: `${i * 90}ms`,
          background: C.surfaceAlt, border: `1px solid ${C.line}`, borderRadius: 14, padding: "18px 16px" }}>
          <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 30, fontWeight: 700,
            color: C.tealDeep, lineHeight: 1 }}>{s.value}</div>
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, letterSpacing: ".08em",
            textTransform: "uppercase", color: C.sub, marginTop: 8 }}>{s.label}</div>
          {s.note && <div style={{ fontSize: 12.5, color: C.sub, marginTop: 6 }}>{s.note}</div>}
        </div>
      ))}
    </div>
  );
}

function ProcessFlow({ steps = [] }) {
  const list = steps.slice(0, 5);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      {list.map((st, i) => (
        <div key={i} className="lm-anim" style={{ animationDelay: `${i * 90}ms`,
          display: "grid", gridTemplateColumns: "34px 1fr", gap: 14, paddingBottom: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: C.teal, color: "#fff",
              display: "grid", placeItems: "center", fontFamily: "'Space Mono',monospace", fontWeight: 700,
              fontSize: 14, flex: "0 0 auto" }}>{i + 1}</div>
            {i < list.length - 1 && <div style={{ width: 2, flex: 1, background: C.line, marginTop: 4 }} />}
          </div>
          <div style={{ paddingTop: 4 }}>
            <div style={{ fontWeight: 600, color: C.ink, fontSize: 15 }}>{st.title}</div>
            <div style={{ color: C.sub, fontSize: 13.5, marginTop: 3 }}>{st.text}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Comparison({ left = {}, right = {} }) {
  const Col = ({ d, accent }) => (
    <div style={{ background: C.surfaceAlt, border: `1px solid ${C.line}`, borderRadius: 14,
      padding: 16, borderTop: `3px solid ${accent}` }}>
      <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, textTransform: "uppercase",
        letterSpacing: ".06em", color: accent, fontWeight: 700, marginBottom: 10 }}>{d.title}</div>
      {(d.items || []).slice(0, 5).map((it, i) => (
        <div key={i} style={{ display: "flex", gap: 8, fontSize: 13.5, color: C.ink, marginBottom: 7 }}>
          <span style={{ color: accent, flex: "0 0 auto" }}>›</span><span>{it}</span>
        </div>
      ))}
    </div>
  );
  return (
    <div className="lm-two-col">
      <Col d={left} accent={C.teal} />
      <Col d={right} accent={C.coral} />
    </div>
  );
}

function Severity({ level = 50, levelLabel = "Moderate", lowLabel = "Low", highLabel = "High" }) {
  const pct = Math.max(0, Math.min(100, Number(level) || 0));
  const tone = pct < 34 ? C.teal : pct < 67 ? C.amber : C.coral;
  return (
    <div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 14 }}>
        <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 34, fontWeight: 700, color: tone }}>{pct}</span>
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, textTransform: "uppercase",
          letterSpacing: ".06em", color: tone }}>{levelLabel}</span>
      </div>
      <div style={{ height: 16, borderRadius: 999, background: "#E3EDEC", overflow: "hidden" }}>
        <div className="lm-fill" style={{ height: "100%", width: pct + "%", borderRadius: 999,
          background: `linear-gradient(90deg, ${C.teal}, ${C.amber} 60%, ${C.coral})` }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8,
        fontFamily: "'Space Mono',monospace", fontSize: 11, letterSpacing: ".05em", color: C.sub }}>
        <span>{lowLabel}</span><span>{highLabel}</span>
      </div>
    </div>
  );
}

function IconList({ items = [] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {items.slice(0, 5).map((it, i) => {
        const Ico = getIcon(it.icon);
        return (
          <div key={i} className="lm-anim" style={{ animationDelay: `${i * 80}ms`, display: "grid",
            gridTemplateColumns: "40px 1fr", gap: 12, alignItems: "start", background: C.surfaceAlt,
            border: `1px solid ${C.line}`, borderRadius: 12, padding: "12px 14px" }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: C.mint,
              display: "grid", placeItems: "center" }}>
              <Ico size={20} color={C.tealDeep} strokeWidth={2} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14.5, color: C.ink }}>{it.title}</div>
              {it.text && <div style={{ color: C.sub, fontSize: 13, marginTop: 2 }}>{it.text}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ActionCard({ points = [], urgent = false }) {
  const tone = urgent ? C.coral : C.teal;
  const soft = urgent ? C.coralSoft : C.mint;
  return (
    <div style={{ background: soft, border: `1px solid ${urgent ? "#F1C3C3" : C.line}`, borderRadius: 14, padding: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        {urgent ? <AlertTriangle size={18} color={tone} /> : <CheckCircle2 size={18} color={tone} />}
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, letterSpacing: ".06em",
          textTransform: "uppercase", color: tone, fontWeight: 700 }}>
          {urgent ? "Seek care promptly" : "Recommended next steps"}
        </span>
      </div>
      {points.slice(0, 5).map((p, i) => (
        <div key={i} className="lm-anim" style={{ animationDelay: `${i * 80}ms`, display: "flex",
          gap: 10, fontSize: 14, color: C.ink, marginBottom: 9, lineHeight: 1.45 }}>
          <ArrowRight size={16} color={tone} style={{ flex: "0 0 auto", marginTop: 3 }} />
          <span>{p}</span>
        </div>
      ))}
    </div>
  );
}

function SlideVisual({ slide }) {
  switch (slide.layout) {
    case "stats": return <StatGrid stats={slide.stats} />;
    case "process": return <ProcessFlow steps={slide.steps} />;
    case "comparison": return <Comparison left={slide.left} right={slide.right} />;
    case "severity": return <Severity {...slide} />;
    case "list": return <IconList items={slide.items} />;
    case "action": return <ActionCard points={slide.points} urgent={slide.urgent} />;
    case "overview":
    default:
      return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {(slide.facts || []).slice(0, 4).map((f, i) => (
            <span key={i} className="lm-anim" style={{ animationDelay: `${i * 70}ms`, background: C.mint,
              color: C.tealDeep, border: `1px solid ${C.line}`, borderRadius: 999, padding: "7px 13px",
              fontSize: 13, fontWeight: 500 }}>{f}</span>
          ))}
        </div>
      );
  }
}

/* ---------- main app ---------- */
export default function LumenCarousel() {
  const [stage, setStage] = useState("intake"); // intake | processing | deck
  const [deck, setDeck] = useState(null);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [illus, setIllus] = useState({}); // { [slideIndex]: {loading|b64|url|error} }
  const fileRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const touchX = useRef(null);

  const analyze = useCallback(async (block, previewUrl) => {
    setError(null);
    setStage("processing");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ block }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || `Request failed (${res.status})`);
      const parsed = data.deck;
      if (!parsed || !Array.isArray(parsed.slides) || !parsed.slides.length) throw new Error("no slides");
      setDeck({ ...parsed, preview: previewUrl });
      setIndex(0);
      setIllus({});
      setStage("deck");
    } catch (e) {
      setError(humanError(e));
      setStage("intake");
    }
  }, []);

  const handleFile = useCallback(async (file) => {
    if (!file) return;
    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    const isImg = file.type.startsWith("image/");
    if (!isPdf && !isImg) {
      setError("Please upload a PDF or an image (PNG, JPG, HEIC).");
      return;
    }
    try {
      const b64 = await toBase64(file);
      const mime = isPdf ? "application/pdf" : file.type || "image/png";
      const dataUrl = `data:${mime};base64,${b64}`;
      const block = isPdf
        ? { type: "file", file: { filename: file.name || "upload.pdf", file_data: dataUrl } }
        : { type: "image_url", image_url: { url: dataUrl } };
      const previewUrl = isImg ? URL.createObjectURL(file) : null;
      analyze(block, previewUrl);
    } catch (e) {
      setError(humanError(e));
    }
  }, [analyze]);

  /* camera */
  const startCam = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } }, audio: false,
      });
      streamRef.current = stream;
      setCamOn(true);
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = stream; }, 50);
    } catch {
      setError("Camera isn't available here. You can upload a photo instead.");
    }
  }, []);

  const stopCam = useCallback(() => {
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCamOn(false);
  }, []);

  const capture = useCallback(async () => {
    const v = videoRef.current;
    if (!v) return;
    const cv = document.createElement("canvas");
    cv.width = v.videoWidth || 1080;
    cv.height = v.videoHeight || 1080;
    cv.getContext("2d").drawImage(v, 0, 0, cv.width, cv.height);
    const url = cv.toDataURL("image/jpeg", 0.9);
    stopCam();
    analyze({ type: "image_url", image_url: { url } }, url);
  }, [analyze, stopCam]);

  useEffect(() => () => stopCam(), [stopCam]);

  /* illustration */
  const generateIllustration = useCallback(async (i, prompt) => {
    setIllus((p) => ({ ...p, [i]: { loading: true } }));
    try {
      const res = await fetch("/api/illustrate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || `Request failed (${res.status})`);
      setIllus((p) => ({ ...p, [i]: { b64: data.image, url: data.url } }));
    } catch (e) {
      setIllus((p) => ({ ...p, [i]: { error: humanError(e) } }));
    }
  }, []);

  /* nav */
  const go = useCallback((d) => {
    if (!deck) return;
    setDir(d);
    setIndex((i) => Math.max(0, Math.min(deck.slides.length - 1, i + d)));
  }, [deck]);

  useEffect(() => {
    if (stage !== "deck") return;
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, go]);

  const reset = () => { setDeck(null); setStage("intake"); setError(null); setIllus({}); };

  const slide = deck && deck.slides[index];
  const SlideIcon = slide ? getIcon(slide.icon) : Activity;
  const total = deck ? deck.slides.length : 0;
  const cur = illus[index];
  const imgSrc = cur && (cur.b64 ? `data:image/png;base64,${cur.b64}` : cur.url);

  return (
    <div className="lumen-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&family=Inter:wght@400;500;600&display=swap');
        .lumen-root{font-family:'Inter',system-ui,sans-serif;color:${C.ink};background:
          radial-gradient(1200px 500px at 50% -10%, #F6FBFA, ${C.bg});min-height:100vh;
          -webkit-font-smoothing:antialiased;padding:22px 16px 40px;box-sizing:border-box;}
        .lumen-root *{box-sizing:border-box;}
        .lm-wrap{max-width:720px;margin:0 auto;}
        .pulse-draw{stroke-dasharray:60 260;animation:pd 2.6s linear infinite;}
        @keyframes pd{to{stroke-dashoffset:-320;}}
        .lm-anim{animation:rise .5s cubic-bezier(.2,.7,.2,1) both;}
        @keyframes rise{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:none;}}
        .lm-slide-in{animation:sin .42s cubic-bezier(.2,.7,.2,1) both;}
        @keyframes sin{from{opacity:0;transform:translateX(var(--dx,24px)) scale(.99);}to{opacity:1;transform:none;}}
        .lm-fill{animation:grow .8s cubic-bezier(.2,.7,.2,1) both;}
        @keyframes grow{from{width:0 !important;}}
        .lm-stat-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
        .lm-two-col{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
        @media(max-width:520px){.lm-stat-grid,.lm-two-col{grid-template-columns:1fr;}}
        .lm-btn{font-family:'Inter',sans-serif;font-weight:600;border:none;cursor:pointer;
          border-radius:12px;transition:transform .12s ease,box-shadow .12s ease;}
        .lm-btn:hover{transform:translateY(-1px);}
        .lm-btn:active{transform:translateY(0);}
        .lm-ghost:hover{background:${C.surfaceAlt};}
        .lm-nav:disabled{opacity:.3;cursor:default;transform:none;}
        .lm-spin{animation:spin 1s linear infinite;}
        @keyframes spin{to{transform:rotate(360deg);}}
        :focus-visible{outline:2px solid ${C.teal};outline-offset:2px;}
        @media(prefers-reduced-motion:reduce){*{animation:none !important;}}
      `}</style>

      <div className="lm-wrap">
        {/* brand header */}
        <header style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: C.ink,
            display: "grid", placeItems: "center", flex: "0 0 auto" }}>
            <HeartPulse size={22} color={C.mint} strokeWidth={2.2} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 19,
              letterSpacing: "-.01em" }}>LUMEN</div>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10.5, letterSpacing: ".14em",
              textTransform: "uppercase", color: C.sub }}>Biomedical Carousel Engine</div>
          </div>
          {stage === "deck" && (
            <button className="lm-btn lm-ghost" onClick={reset}
              style={{ background: "transparent", border: `1px solid ${C.line}`, color: C.ink,
                padding: "8px 12px", display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
              <RotateCcw size={15} /> New
            </button>
          )}
        </header>
        <div style={{ marginBottom: 22 }}><PulseLine height={34} running={stage === "processing"} /></div>

        {/* ---------- INTAKE ---------- */}
        {stage === "intake" && (
          <>
            <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 34, lineHeight: 1.08,
              fontWeight: 700, letterSpacing: "-.02em", margin: "0 0 10px" }}>
              Turn any medical file into a clear, visual brief.
            </h1>
            <p style={{ color: C.sub, fontSize: 15.5, lineHeight: 1.5, margin: "0 0 22px", maxWidth: 560 }}>
              Drop a lab report, scan, prescription, or clinical photo — or capture one live. LUMEN reads it
              and builds an animated, plain-language carousel of what it means and what to do next.
            </p>

            {!camOn ? (
              <>
                <div
                  className="lm-drop"
                  onClick={() => fileRef.current && fileRef.current.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
                  style={{ border: `2px dashed ${dragOver ? C.teal : C.line}`,
                    background: dragOver ? C.mint : C.surface, borderRadius: 18, padding: "38px 20px",
                    textAlign: "center", cursor: "pointer" }}>
                  <div style={{ width: 56, height: 56, borderRadius: 16, background: C.mint, margin: "0 auto 14px",
                    display: "grid", placeItems: "center" }}>
                    <Upload size={26} color={C.tealDeep} />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>Drop a file or click to browse</div>
                  <div style={{ color: C.sub, fontSize: 13, marginTop: 6,
                    fontFamily: "'Space Mono',monospace", letterSpacing: ".03em" }}>PDF · PNG · JPG · HEIC</div>
                </div>
                <input ref={fileRef} type="file" accept=".pdf,image/*" style={{ display: "none" }}
                  onChange={(e) => handleFile(e.target.files[0])} />

                <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "16px 0" }}>
                  <div style={{ flex: 1, height: 1, background: C.line }} />
                  <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: C.sub, letterSpacing: ".1em" }}>OR</span>
                  <div style={{ flex: 1, height: 1, background: C.line }} />
                </div>

                <button className="lm-btn" onClick={startCam}
                  style={{ width: "100%", background: C.ink, color: "#fff", padding: "15px",
                    fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 9 }}>
                  <Camera size={19} /> Capture a live picture
                </button>
              </>
            ) : (
              <div style={{ borderRadius: 18, overflow: "hidden", background: "#000", position: "relative" }}>
                <video ref={videoRef} autoPlay playsInline muted
                  style={{ width: "100%", display: "block", maxHeight: 420, objectFit: "cover" }} />
                <div style={{ position: "absolute", inset: 14, border: `2px solid ${C.mint}`,
                  borderRadius: 12, pointerEvents: "none", opacity: .6 }} />
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, display: "flex",
                  justifyContent: "center", gap: 12 }}>
                  <button className="lm-btn" onClick={capture}
                    style={{ background: "#fff", color: C.ink, padding: "13px 22px", fontSize: 15,
                      display: "flex", alignItems: "center", gap: 8 }}>
                    <ScanLine size={18} color={C.tealDeep} /> Capture
                  </button>
                  <button className="lm-btn" onClick={stopCam}
                    style={{ background: "rgba(0,0,0,.55)", color: "#fff", padding: "13px 16px" }}>
                    <X size={18} />
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div style={{ marginTop: 16, background: C.coralSoft, border: "1px solid #F1C3C3",
                borderRadius: 12, padding: "12px 14px", color: "#8E2C2C", fontSize: 13.5, display: "flex", gap: 9 }}>
                <AlertTriangle size={17} style={{ flex: "0 0 auto", marginTop: 1 }} /> {error}
              </div>
            )}

            <p style={{ marginTop: 22, fontSize: 12, color: C.sub, lineHeight: 1.5,
              borderTop: `1px solid ${C.line}`, paddingTop: 14 }}>
              <strong style={{ color: C.ink }}>Educational only.</strong> LUMEN is not a medical device and does
              not diagnose. Always confirm anything here with a qualified clinician.
            </p>
          </>
        )}

        {/* ---------- PROCESSING ---------- */}
        {stage === "processing" && (
          <div style={{ textAlign: "center", padding: "40px 10px" }}>
            <div style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 18,
              padding: "30px 20px", maxWidth: 460, margin: "0 auto" }}>
              <div style={{ marginBottom: 18 }}><PulseLine height={60} running /></div>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, letterSpacing: ".14em",
                textTransform: "uppercase", color: C.tealDeep, fontWeight: 700 }}>Reading specimen…</div>
              <div style={{ color: C.sub, fontSize: 13.5, marginTop: 8 }}>
                Identifying the artifact and drafting your carousel.
              </div>
            </div>
          </div>
        )}

        {/* ---------- DECK ---------- */}
        {stage === "deck" && slide && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
              <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, letterSpacing: ".06em",
                textTransform: "uppercase", background: C.ink, color: "#fff", padding: "4px 9px", borderRadius: 6 }}>
                {deck.docType || "Document"}
              </span>
              <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, letterSpacing: ".06em", color: C.sub }}>
                Read confidence: {deck.confidence || "—"}
              </span>
              {deck.preview && (
                <img src={deck.preview} alt="" style={{ marginLeft: "auto", width: 40, height: 40,
                  objectFit: "cover", borderRadius: 8, border: `1px solid ${C.line}` }} />
              )}
            </div>

            <div
              onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchX.current == null) return;
                const dx = e.changedTouches[0].clientX - touchX.current;
                if (dx < -45) go(1); else if (dx > 45) go(-1);
                touchX.current = null;
              }}
              style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 20,
                padding: "22px 22px 24px", boxShadow: "0 14px 34px -22px rgba(10,30,34,.35)", minHeight: 380 }}>
              <div key={index} className="lm-slide-in" style={{ "--dx": dir > 0 ? "24px" : "-24px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                  <div style={{ width: 46, height: 46, borderRadius: 13, background: C.mint,
                    display: "grid", placeItems: "center", flex: "0 0 auto" }}>
                    <SlideIcon size={24} color={C.tealDeep} strokeWidth={2} />
                  </div>
                  <div>
                    <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10.5, letterSpacing: ".14em",
                      textTransform: "uppercase", color: C.teal, fontWeight: 700 }}>{slide.eyebrow}</div>
                    <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 21, fontWeight: 700,
                      letterSpacing: "-.01em", lineHeight: 1.15, marginTop: 2 }}>{slide.title}</div>
                  </div>
                </div>
                {slide.body && (
                  <p style={{ color: C.sub, fontSize: 15, lineHeight: 1.55, margin: "0 0 18px" }}>{slide.body}</p>
                )}
                <SlideVisual slide={slide} />

                {/* conceptual illustration */}
                {slide.illustration && (
                  <div style={{ marginTop: 18 }}>
                    {!cur && (
                      <button className="lm-btn lm-ghost" onClick={() => generateIllustration(index, slide.illustration)}
                        style={{ background: C.surfaceAlt, border: `1px solid ${C.line}`, color: C.tealDeep,
                          padding: "10px 14px", fontSize: 13.5, display: "inline-flex", alignItems: "center", gap: 7 }}>
                        <Sparkles size={16} /> Generate illustration
                      </button>
                    )}
                    {cur?.loading && (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.sub, fontSize: 13.5 }}>
                        <Loader2 size={16} className="lm-spin" /> Generating illustration…
                      </div>
                    )}
                    {imgSrc && (
                      <figure style={{ margin: 0 }}>
                        <img src={imgSrc} alt="Conceptual illustration"
                          style={{ width: "100%", borderRadius: 14, border: `1px solid ${C.line}`, display: "block" }} />
                        <figcaption style={{ fontFamily: "'Space Mono',monospace", fontSize: 10.5,
                          letterSpacing: ".05em", color: C.sub, marginTop: 7 }}>
                          AI illustration · conceptual diagram, not your actual scan
                        </figcaption>
                      </figure>
                    )}
                    {cur?.error && (
                      <div style={{ color: C.coral, fontSize: 12.5 }}>{cur.error}</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* nav */}
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18 }}>
              <button className="lm-btn lm-nav lm-ghost" onClick={() => go(-1)} disabled={index === 0}
                style={{ background: C.surface, border: `1px solid ${C.line}`, color: C.ink,
                  width: 46, height: 46, display: "grid", placeItems: "center" }}>
                <ChevronLeft size={22} />
              </button>
              <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}>
                {deck.slides.map((_, i) => (
                  <button key={i} onClick={() => { setDir(i > index ? 1 : -1); setIndex(i); }} aria-label={`Slide ${i + 1}`}
                    style={{ width: i === index ? 26 : 8, height: 8, borderRadius: 999, border: "none",
                      cursor: "pointer", padding: 0, transition: "all .25s", background: i === index ? C.teal : C.line }} />
                ))}
              </div>
              <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, color: C.sub,
                minWidth: 52, textAlign: "center" }}>
                {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <button className="lm-btn lm-nav lm-ghost" onClick={() => go(1)} disabled={index === total - 1}
                style={{ background: C.surface, border: `1px solid ${C.line}`, color: C.ink,
                  width: 46, height: 46, display: "grid", placeItems: "center" }}>
                <ChevronRight size={22} />
              </button>
            </div>

            <p style={{ marginTop: 20, fontSize: 12, color: C.sub, lineHeight: 1.5,
              borderTop: `1px solid ${C.line}`, paddingTop: 14, display: "flex", gap: 8 }}>
              <FileText size={15} style={{ flex: "0 0 auto", marginTop: 1 }} />
              Educational summary generated from your upload. Not a diagnosis — verify with a clinician.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
