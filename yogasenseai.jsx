import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Menu, Bell, ChevronLeft, Search, SlidersHorizontal, Settings, Volume2,
  Flame, Calendar as CalendarIcon, BarChart3, BookOpen, Home as HomeIcon,
  Video, User, ArrowRight, Check, AlertTriangle, X, Play, Square,
  Wifi, Zap, Award, Clock, Target
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

/* ---------------------------------------------------------------------- */
/*  TOKENS                                                                  */
/* ---------------------------------------------------------------------- */

const T = {
  bg: "#07100C",
  bgSoft: "#0B1712",
  card: "#101D17",
  card2: "#132217",
  border: "rgba(166,255,77,0.14)",
  borderSoft: "rgba(255,255,255,0.06)",
  accent: "#A6FF4D",
  accentDim: "#6FBF2E",
  accentSoft: "rgba(166,255,77,0.12)",
  text: "#F2F7F0",
  textDim: "#93A69B",
  textFaint: "#586B60",
  warn: "#FFB443",
  warnSoft: "rgba(255,180,67,0.14)",
  danger: "#FF5C5C",
  dangerSoft: "rgba(255,92,92,0.14)",
  fontDisplay: "'Space Grotesk', 'Inter', sans-serif",
  fontBody: "'Inter', sans-serif",
  fontMono: "'IBM Plex Mono', monospace",
};

const statusColor = (s) => (s === "good" ? T.accent : s === "slight" ? T.warn : T.danger);
const statusSoft = (s) => (s === "good" ? T.accentSoft : s === "slight" ? T.warnSoft : T.dangerSoft);

/* ---------------------------------------------------------------------- */
/*  DATA                                                                    */
/* ---------------------------------------------------------------------- */

const POSES = [
  { id: "p1", sanskrit: "Tadasana", english: "Mountain Pose", category: "Standing", difficulty: "Beginner", glyph: "stand" },
  { id: "p2", sanskrit: "Vrikshasana", english: "Tree Pose", category: "Standing", difficulty: "Beginner", glyph: "tree" },
  { id: "p3", sanskrit: "Trikonasana", english: "Triangle Pose", category: "Standing", difficulty: "Intermediate", glyph: "triangle" },
  { id: "p4", sanskrit: "Virabhadrasana I", english: "Warrior I Pose", category: "Standing", difficulty: "Intermediate", glyph: "warrior" },
  { id: "p5", sanskrit: "Bhujangasana", english: "Cobra Pose", category: "Backbend", difficulty: "Beginner", glyph: "backbend" },
  { id: "p6", sanskrit: "Adho Mukha Svanasana", english: "Downward Facing Dog", category: "Invert", difficulty: "Beginner", glyph: "invert" },
  { id: "p7", sanskrit: "Setu Bandhasana", english: "Bridge Pose", category: "Backbend", difficulty: "Intermediate", glyph: "bridge" },
  { id: "p8", sanskrit: "Padmasana", english: "Lotus Pose", category: "Seated", difficulty: "Advanced", glyph: "seated" },
];

const CATEGORIES = ["All", "Standing", "Seated", "Backbend", "Invert"];

const JOINT_LABELS = [
  "Left Shoulder", "Right Shoulder", "Left Elbow", "Right Elbow",
  "Left Hip", "Left Knee", "Right Knee", "Spine",
];
const BASE_ANGLES = [178, 176, 180, 179, 174, 167, 178, 2];

const BREAKDOWN_LABELS = [
  "Overall Alignment", "Shoulder Alignment", "Hip Alignment",
  "Knee Alignment", "Torso Alignment", "Balance & Stability",
];
const BASE_BREAKDOWN = [87, 92, 86, 78, 84, 89];

const TREND_DATES = ["Aug 6", "Aug 9", "Aug 11", "Aug 14", "Aug 16", "Aug 18", "Aug 20"];
const BASE_TREND = [72, 76, 81, 84, 87, 84, 87];

/* ---------------------------------------------------------------------- */
/*  SMALL HELPERS                                                           */
/* ---------------------------------------------------------------------- */

function scoreStatus(v) {
  if (v >= 85) return "good";
  if (v >= 70) return "slight";
  return "poor";
}

function jitter(base, amt) {
  return Math.max(0, Math.min(100, Math.round(base + (Math.random() - 0.5) * amt)));
}

/* ---------------------------------------------------------------------- */
/*  PRIMITIVE COMPONENTS                                                    */
/* ---------------------------------------------------------------------- */

function ProgressRing({ value, size = 96, stroke = 9, label, sub, color = T.accent }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={T.borderSoft} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(.4,0,.2,1)" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>
        <span style={{ fontFamily: T.fontDisplay, fontWeight: 700, fontSize: size * 0.24, color: T.text, lineHeight: 1 }}>{label}</span>
        {sub && <span style={{ fontFamily: T.fontBody, fontSize: 10, color: T.textDim, marginTop: 3 }}>{sub}</span>}
      </div>
    </div>
  );
}

function ScoreBar({ label, value }) {
  const c = statusColor(scoreStatus(value));
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontFamily: T.fontBody, fontSize: 13, color: T.textDim }}>{label}</span>
        <span style={{ fontFamily: T.fontMono, fontSize: 13, color: T.text, fontWeight: 600 }}>{value}/100</span>
      </div>
      <div style={{ height: 6, borderRadius: 999, background: T.borderSoft, overflow: "hidden" }}>
        <div style={{
          width: `${value}%`, height: "100%", borderRadius: 999, background: c,
          transition: "width 700ms cubic-bezier(.4,0,.2,1)",
        }} />
      </div>
    </div>
  );
}

function CategoryChip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily: T.fontBody, fontSize: 13, fontWeight: 600, whiteSpace: "nowrap",
        padding: "8px 16px", borderRadius: 999, border: `1px solid ${active ? T.accent : T.border}`,
        background: active ? T.accentSoft : "transparent", color: active ? T.accent : T.textDim,
        cursor: "pointer", transition: "all 150ms",
      }}
    >
      {label}
    </button>
  );
}

/* Simple category-based pose glyph (vector, not photo) */
function PoseGlyph({ type, color = T.accent, size = 40 }) {
  const stroke = color;
  const common = { stroke, strokeWidth: 2.4, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" };
  const paths = {
    stand: <g {...common}><circle cx="20" cy="7" r="3.4" /><line x1="20" y1="10.5" x2="20" y2="24" /><line x1="20" y1="14" x2="13" y2="20" /><line x1="20" y1="14" x2="27" y2="20" /><line x1="20" y1="24" x2="15" y2="35" /><line x1="20" y1="24" x2="25" y2="35" /></g>,
    tree: <g {...common}><circle cx="20" cy="7" r="3.4" /><line x1="20" y1="10.5" x2="20" y2="24" /><line x1="20" y1="13" x2="10" y2="6" /><line x1="20" y1="13" x2="30" y2="6" /><line x1="20" y1="24" x2="17" y2="35" /><line x1="20" y1="24" x2="27" y2="22" /><line x1="27" y1="22" x2="18" y2="27" /></g>,
    triangle: <g {...common}><circle cx="14" cy="7" r="3.2" /><line x1="14" y1="10" x2="20" y2="22" /><line x1="14" y1="14" x2="6" y2="10" /><line x1="14" y1="14" x2="30" y2="30" /><line x1="20" y1="22" x2="12" y2="35" /><line x1="20" y1="22" x2="30" y2="12" /></g>,
    warrior: <g {...common}><circle cx="20" cy="8" r="3.2" /><line x1="20" y1="11" x2="20" y2="23" /><line x1="20" y1="14" x2="9" y2="14" /><line x1="20" y1="14" x2="31" y2="14" /><line x1="20" y1="23" x2="12" y2="35" /><line x1="20" y1="23" x2="30" y2="30" /></g>,
    backbend: <g {...common}><circle cx="10" cy="20" r="3.2" /><path d="M13 20 Q22 24 27 15" /><line x1="13" y1="21" x2="10" y2="30" /><line x1="27" y1="15" x2="34" y2="10" /><line x1="18" y1="24" x2="16" y2="34" /><line x1="18" y1="24" x2="24" y2="33" /></g>,
    invert: <g {...common}><circle cx="30" cy="30" r="3.2" /><path d="M27 30 L14 22 L8 8" /><path d="M14 22 L20 34" /><path d="M14 22 L28 14" /><line x1="8" y1="8" x2="4" y2="16" /></g>,
    bridge: <g {...common}><circle cx="9" cy="26" r="3" /><path d="M12 26 Q20 12 30 24" /><line x1="30" y1="24" x2="30" y2="34" /><line x1="12" y1="27" x2="7" y2="35" /><line x1="20" y1="18" x2="20" y2="10" /></g>,
    seated: <g {...common}><circle cx="20" cy="9" r="3.2" /><line x1="20" y1="12" x2="20" y2="22" /><path d="M20 22 Q13 26 9 22" /><path d="M20 22 Q27 26 31 22" /><line x1="20" y1="15" x2="12" y2="19" /><line x1="20" y1="15" x2="28" y2="19" /></g>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      {paths[type] || paths.stand}
    </svg>
  );
}

function BottomNav({ screen, go }) {
  const items = [
    { id: "home", icon: HomeIcon, label: "Home" },
    { id: "live", icon: Video, label: "Live" },
    { id: "library", icon: BookOpen, label: "Library" },
    { id: "score", icon: BarChart3, label: "Progress" },
    { id: "profile", icon: User, label: "Profile" },
  ];
  return (
    <div style={{
      position: "sticky", bottom: 0, display: "flex", background: "rgba(11,23,18,0.92)",
      backdropFilter: "blur(10px)", borderTop: `1px solid ${T.border}`, padding: "10px 4px 14px",
    }}>
      {items.map((it) => {
        const active = screen === it.id;
        const Icon = it.icon;
        return (
          <button key={it.id} onClick={() => go(it.id)} style={{
            flex: 1, background: "none", border: "none", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
          }}>
            <Icon size={20} color={active ? T.accent : T.textFaint} strokeWidth={active ? 2.4 : 2} />
            <span style={{
              fontFamily: T.fontBody, fontSize: 10, fontWeight: active ? 700 : 500,
              color: active ? T.accent : T.textFaint,
            }}>{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function TopBar({ title, onBack, right }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "18px 20px 6px",
    }}>
      <button onClick={onBack} style={{
        width: 36, height: 36, borderRadius: 12, border: `1px solid ${T.border}`,
        background: T.card, display: "flex", alignItems: "center", justifyContent: "center",
        cursor: onBack ? "pointer" : "default", opacity: onBack ? 1 : 0,
      }}>
        <ChevronLeft size={18} color={T.text} />
      </button>
      <span style={{ fontFamily: T.fontDisplay, fontWeight: 600, fontSize: 15, color: T.text }}>{title}</span>
      <div style={{ width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {right}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  SCREEN: HOME                                                            */
/* ---------------------------------------------------------------------- */

function HomeScreen({ go, streak, goalMin, historyCount }) {
  const goalPct = Math.min(100, Math.round((goalMin / 30) * 100));
  return (
    <div style={{ paddingBottom: 8 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 20px 0" }}>
        <button style={{ background: "none", border: "none", cursor: "pointer" }}>
          <Menu size={22} color={T.text} />
        </button>
        <span style={{ fontFamily: T.fontDisplay, fontWeight: 700, fontSize: 15, letterSpacing: 0.3, color: T.text }}>
          YOGA<span style={{ color: T.accent }}>SENSE</span> AI
        </span>
        <button style={{ background: "none", border: "none", cursor: "pointer", position: "relative" }}>
          <Bell size={20} color={T.text} />
          <span style={{
            position: "absolute", top: -2, right: -2, width: 7, height: 7, borderRadius: 999, background: T.accent,
          }} />
        </button>
      </div>

      <div style={{ padding: "22px 20px 4px" }}>
        <p style={{ fontFamily: T.fontBody, fontSize: 13, letterSpacing: 1.5, color: T.accentDim, fontWeight: 700, margin: 0, textTransform: "uppercase" }}>
          AI Powered Yoga Coach
        </p>
        <h1 style={{ fontFamily: T.fontDisplay, fontSize: 26, fontWeight: 700, color: T.text, margin: "6px 0 4px" }}>
          Good Morning! 👋
        </h1>
        <p style={{ fontFamily: T.fontBody, fontSize: 14, color: T.textDim, margin: 0 }}>
          Ready to continue your yoga journey?
        </p>
      </div>

      {/* Hero CTA */}
      <div style={{ padding: "18px 20px 0" }}>
        <div style={{
          position: "relative", borderRadius: 24, overflow: "hidden", padding: 22,
          background: `linear-gradient(155deg, #16281C 0%, #0B1710 70%)`,
          border: `1px solid ${T.border}`, minHeight: 168,
        }}>
          <div style={{
            position: "absolute", right: -30, top: -30, width: 160, height: 160, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(166,255,77,0.16), transparent 70%)",
          }} />
          <div style={{ position: "relative" }}>
            <h2 style={{ fontFamily: T.fontDisplay, fontSize: 19, fontWeight: 700, color: T.text, margin: "0 0 8px" }}>
              Start Your Session
            </h2>
            <p style={{ fontFamily: T.fontBody, fontSize: 12.5, color: T.textDim, margin: "0 0 20px", maxWidth: 210, lineHeight: 1.5 }}>
              Get real-time pose analysis, posture correction and personalized feedback.
            </p>
            <button onClick={() => go("library")} style={{
              display: "inline-flex", alignItems: "center", gap: 8, background: T.accent,
              color: "#0A1206", border: "none", borderRadius: 14, padding: "11px 18px",
              fontFamily: T.fontBody, fontWeight: 700, fontSize: 13.5, cursor: "pointer",
            }}>
              Start Now <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ padding: "20px 20px 0" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
          {[
            { icon: BookOpen, label: "Library", to: "library" },
            { icon: Clock, label: "History", to: "history" },
            { icon: BarChart3, label: "Progress", to: "score" },
            { icon: CalendarIcon, label: "Calendar", to: "calendar" },
          ].map((a) => (
            <button key={a.label} onClick={() => go(a.to)} style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
              background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 16,
              padding: "14px 4px", cursor: "pointer",
            }}>
              <a.icon size={18} color={T.accent} />
              <span style={{ fontFamily: T.fontBody, fontSize: 10.5, color: T.textDim, fontWeight: 600 }}>{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Goal + Streak */}
      <div style={{ padding: "18px 20px 0", display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
        <div style={{
          background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 18, padding: 16,
          display: "flex", alignItems: "center", gap: 14,
        }}>
          <ProgressRing value={goalPct} size={64} stroke={6} label={`${goalPct}%`} />
          <div>
            <p style={{ fontFamily: T.fontBody, fontSize: 11, color: T.textDim, margin: "0 0 4px", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Today's Goal</p>
            <p style={{ fontFamily: T.fontMono, fontSize: 16, color: T.text, margin: 0, fontWeight: 700 }}>{goalMin} / 30 min</p>
          </div>
        </div>
        <div style={{
          background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 18, padding: 16,
          display: "flex", flexDirection: "column", justifyContent: "center", gap: 6,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Flame size={17} color={T.warn} />
            <span style={{ fontFamily: T.fontDisplay, fontWeight: 700, fontSize: 20, color: T.text }}>{streak} Days</span>
          </div>
          <p style={{ fontFamily: T.fontBody, fontSize: 11.5, color: T.textDim, margin: 0 }}>Keep it up! 🔥</p>
        </div>
      </div>

      {historyCount > 0 && (
        <div style={{ padding: "16px 20px 0" }}>
          <p style={{ fontFamily: T.fontBody, fontSize: 11.5, color: T.textFaint, margin: 0 }}>
            {historyCount} session{historyCount > 1 ? "s" : ""} completed this visit
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  SCREEN: POSE LIBRARY                                                    */
/* ---------------------------------------------------------------------- */

function LibraryScreen({ go, selectedId, setSelectedId }) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");

  const filtered = POSES.filter((p) => {
    const matchCat = cat === "All" || p.category === cat;
    const matchSearch = (p.sanskrit + " " + p.english).toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <TopBar title="Select Pose" onBack={() => go("home")} />

      <div style={{ padding: "10px 20px 0", display: "flex", gap: 10 }}>
        <div style={{
          flex: 1, display: "flex", alignItems: "center", gap: 8, background: T.card,
          border: `1px solid ${T.borderSoft}`, borderRadius: 14, padding: "10px 14px",
        }}>
          <Search size={16} color={T.textFaint} />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pose..."
            style={{
              background: "none", border: "none", outline: "none", color: T.text,
              fontFamily: T.fontBody, fontSize: 13, width: "100%",
            }}
          />
        </div>
        <button style={{
          width: 40, height: 40, borderRadius: 14, border: `1px solid ${T.border}`,
          background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
        }}>
          <SlidersHorizontal size={16} color={T.accent} />
        </button>
      </div>

      <div style={{ display: "flex", gap: 8, padding: "14px 20px 4px", overflowX: "auto" }}>
        {CATEGORIES.map((c) => (
          <CategoryChip key={c} label={c} active={cat === c} onClick={() => setCat(c)} />
        ))}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "10px 20px 100px" }}>
        {filtered.length === 0 && (
          <p style={{ fontFamily: T.fontBody, fontSize: 13, color: T.textFaint, textAlign: "center", marginTop: 40 }}>
            No poses match "{search}".
          </p>
        )}
        {filtered.map((p) => {
          const selected = selectedId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedId(p.id)}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 14,
                background: selected ? T.accentSoft : T.card,
                border: `1.5px solid ${selected ? T.accent : T.borderSoft}`,
                borderRadius: 16, padding: "12px 14px", marginBottom: 10, cursor: "pointer",
                textAlign: "left",
              }}
            >
              <div style={{
                width: 46, height: 46, borderRadius: 12, background: T.card2,
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <PoseGlyph type={p.glyph} color={selected ? T.accent : T.textDim} size={30} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontFamily: T.fontDisplay, fontSize: 14, fontWeight: 600, color: T.text, margin: 0 }}>{p.sanskrit}</p>
                <p style={{ fontFamily: T.fontBody, fontSize: 12, color: T.textDim, margin: "2px 0 0" }}>{p.english}</p>
              </div>
              <span style={{
                fontFamily: T.fontBody, fontSize: 10, color: T.textFaint, border: `1px solid ${T.borderSoft}`,
                borderRadius: 999, padding: "3px 8px", flexShrink: 0,
              }}>{p.difficulty}</span>
              <ArrowRight size={15} color={selected ? T.accent : T.textFaint} />
            </button>
          );
        })}
      </div>

      <div style={{ padding: "12px 20px 18px", position: "sticky", bottom: 0, background: T.bg }}>
        <button
          disabled={!selectedId}
          onClick={() => go("live")}
          style={{
            width: "100%", padding: "15px", borderRadius: 16, border: "none",
            background: selectedId ? T.accent : T.card2, color: selectedId ? "#0A1206" : T.textFaint,
            fontFamily: T.fontBody, fontWeight: 700, fontSize: 14.5,
            cursor: selectedId ? "pointer" : "not-allowed",
          }}
        >
          Start Practice
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  SCREEN: LIVE POSE DETECTION                                             */
/* ---------------------------------------------------------------------- */

const SKELETON_EDGES = [
  ["head", "neck"], ["neck", "lShoulder"], ["neck", "rShoulder"],
  ["lShoulder", "lElbow"], ["lElbow", "lWrist"],
  ["rShoulder", "rElbow"], ["rElbow", "rWrist"],
  ["neck", "spine"], ["spine", "lHip"], ["spine", "rHip"],
  ["lHip", "lKnee"], ["lKnee", "lAnkle"],
  ["rHip", "rKnee"], ["rKnee", "rAnkle"],
];

const BASE_JOINTS = {
  head: [140, 42], neck: [140, 66],
  lShoulder: [112, 74], rShoulder: [168, 74],
  lElbow: [96, 108], rElbow: [184, 108],
  lWrist: [88, 140], rWrist: [192, 140],
  spine: [140, 130], lHip: [122, 156], rHip: [158, 156],
  lKnee: [116, 208], rKnee: [164, 206],
  lAnkle: [112, 258], rAnkle: [168, 256],
};

function LiveScreen({ go, pose, onFinishSession }) {
  const [seconds, setSeconds] = useState(0);
  const [fps, setFps] = useState(29);
  const [confidence, setConfidence] = useState(94);
  const [wobble, setWobble] = useState({});
  const [kneeWarn, setKneeWarn] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const j = setInterval(() => {
      setFps(28 + Math.round(Math.random() * 3));
      setConfidence(jitter(96, 6));
      const w = {};
      Object.keys(BASE_JOINTS).forEach((k) => {
        w[k] = [(Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3];
      });
      setWobble(w);
      setKneeWarn(Math.random() > 0.6);
    }, 500);
    return () => clearInterval(j);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  const jointAt = (key) => {
    const base = BASE_JOINTS[key];
    const w = wobble[key] || [0, 0];
    return [base[0] + w[0], base[1] + w[1]];
  };
  const isBadJoint = (key) => kneeWarn && (key === "lKnee" || key === "rKnee");

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <TopBar title="Live Pose Detection" onBack={() => go("library")} right={<Settings size={18} color={T.text} />} />

      <div style={{ flex: 1, position: "relative", margin: "8px 20px", borderRadius: 24, overflow: "hidden", background: "#050B07", border: `1px solid ${T.border}`, minHeight: 380 }}>
        {/* fake camera background */}
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(circle at 50% 30%, #16261B 0%, #050B07 75%)",
        }} />
        {/* skeleton overlay */}
        <svg viewBox="0 0 280 300" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          {SKELETON_EDGES.map(([a, b], i) => {
            const [x1, y1] = jointAt(a);
            const [x2, y2] = jointAt(b);
            const bad = isBadJoint(a) || isBadJoint(b);
            return (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={bad ? T.warn : T.accent} strokeWidth={2.5} strokeLinecap="round"
                opacity={0.9} />
            );
          })}
          {Object.keys(BASE_JOINTS).map((k) => {
            const [x, y] = jointAt(k);
            const bad = isBadJoint(k);
            return (
              <circle key={k} cx={x} cy={y} r={bad ? 5.5 : 4.2}
                fill={bad ? T.warn : T.accent} stroke="#050B07" strokeWidth={1.5} />
            );
          })}
        </svg>

        {/* HUD */}
        <div style={{ position: "absolute", top: 14, left: 14, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: T.accent, boxShadow: `0 0 8px ${T.accent}` }} />
          <span style={{ fontFamily: T.fontMono, fontSize: 11, color: T.accent, fontWeight: 600 }}>Camera Active</span>
        </div>
        <div style={{ position: "absolute", top: 14, right: 14, display: "flex", alignItems: "center", gap: 4 }}>
          <Wifi size={12} color={T.textDim} />
          <span style={{ fontFamily: T.fontMono, fontSize: 11, color: T.textDim }}>{fps} FPS</span>
        </div>
        <div style={{
          position: "absolute", bottom: 14, right: 14, fontFamily: T.fontMono, fontSize: 20,
          color: T.text, fontWeight: 600, letterSpacing: 1,
        }}>{mm}:{ss}</div>
        {kneeWarn && (
          <div style={{
            position: "absolute", bottom: 14, left: 14, display: "flex", alignItems: "center", gap: 6,
            background: "rgba(255,180,67,0.15)", border: `1px solid ${T.warn}`, borderRadius: 999,
            padding: "5px 10px",
          }}>
            <AlertTriangle size={12} color={T.warn} />
            <span style={{ fontFamily: T.fontBody, fontSize: 10.5, color: T.warn, fontWeight: 600 }}>Check knee alignment</span>
          </div>
        )}
      </div>

      {/* pose info card */}
      <div style={{
        margin: "6px 20px 0", display: "flex", alignItems: "center", gap: 12,
        background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 18, padding: 14,
      }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: T.card2, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <PoseGlyph type={pose.glyph} size={28} />
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontFamily: T.fontDisplay, fontSize: 14, fontWeight: 700, color: T.text, margin: 0 }}>{pose.sanskrit}</p>
          <p style={{ fontFamily: T.fontBody, fontSize: 11.5, color: T.textDim, margin: "2px 0 0" }}>{pose.english}</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontFamily: T.fontMono, fontSize: 15, fontWeight: 700, color: T.accent, margin: 0 }}>{confidence}%</p>
          <p style={{ fontFamily: T.fontBody, fontSize: 9.5, color: T.textFaint, margin: 0 }}>Confidence</p>
        </div>
      </div>

      <div style={{ padding: "14px 20px 18px" }}>
        <button
          onClick={() => onFinishSession(seconds)}
          style={{
            width: "100%", padding: "15px", borderRadius: 16, border: "none",
            background: T.danger, color: "#2A0808", fontFamily: T.fontBody, fontWeight: 700,
            fontSize: 14.5, cursor: "pointer", display: "flex", alignItems: "center",
            justifyContent: "center", gap: 8,
          }}
        >
          <Square size={14} fill="#2A0808" /> Stop Session
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  SCREEN: POSTURE SCORE                                                   */
/* ---------------------------------------------------------------------- */

function ScoreScreen({ go, sessionResult, trend }) {
  const overall = sessionResult ? sessionResult.overall : BASE_BREAKDOWN[0];
  const breakdown = sessionResult ? sessionResult.breakdown : BASE_BREAKDOWN;
  const status = overall >= 85 ? "Good" : overall >= 70 ? "Fair" : "Needs Work";
  const chartData = trend.map((v, i) => ({ name: TREND_DATES[i] ?? `S${i + 1}`, score: v }));

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <TopBar title="Posture Score" onBack={() => go(sessionResult ? "live" : "home")} />

      <div style={{ overflowY: "auto", padding: "6px 20px 100px" }}>
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center", padding: "18px 0 8px",
        }}>
          <ProgressRing value={overall} size={148} stroke={13} label={`${overall}`} sub="/ 100" color={statusColor(scoreStatus(overall))} />
          <p style={{ fontFamily: T.fontDisplay, fontSize: 16, fontWeight: 700, color: statusColor(scoreStatus(overall)), margin: "14px 0 4px" }}>{status}</p>
          <p style={{ fontFamily: T.fontBody, fontSize: 12.5, color: T.textDim, margin: 0, textAlign: "center" }}>
            {overall >= 85 ? "You are doing great! Keep it up." : overall >= 70 ? "Solid session — a few tweaks will help." : "Let's work on alignment next time."}
          </p>
        </div>

        <div style={{ background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 20, padding: 18, marginTop: 16 }}>
          <p style={{ fontFamily: T.fontDisplay, fontSize: 13, fontWeight: 700, color: T.text, margin: "0 0 14px" }}>Score Breakdown</p>
          {BREAKDOWN_LABELS.map((l, i) => (
            <ScoreBar key={l} label={l} value={breakdown[i]} />
          ))}
        </div>

        <div style={{ background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 20, padding: 18, marginTop: 16 }}>
          <p style={{ fontFamily: T.fontDisplay, fontSize: 13, fontWeight: 700, color: T.text, margin: "0 0 14px" }}>Score Trend (Last 7 Sessions)</p>
          <div style={{ height: 150 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
                <CartesianGrid stroke={T.borderSoft} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: T.textFaint, fontSize: 10, fontFamily: T.fontBody }} axisLine={false} tickLine={false} />
                <YAxis domain={[50, 100]} tick={{ fill: T.textFaint, fontSize: 10, fontFamily: T.fontBody }} axisLine={false} tickLine={false} width={28} />
                <Tooltip
                  contentStyle={{ background: T.card2, border: `1px solid ${T.border}`, borderRadius: 10, fontFamily: T.fontBody, fontSize: 12 }}
                  labelStyle={{ color: T.textDim }}
                  itemStyle={{ color: T.accent }}
                />
                <Line type="monotone" dataKey="score" stroke={T.accent} strokeWidth={2.5} dot={{ r: 3, fill: T.accent }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {sessionResult && (
          <button onClick={() => go("feedback")} style={{
            width: "100%", marginTop: 18, padding: "15px", borderRadius: 16, border: "none",
            background: T.accent, color: "#0A1206", fontFamily: T.fontBody, fontWeight: 700, fontSize: 14.5,
            cursor: "pointer",
          }}>
            View Detailed Feedback
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  SCREEN: FEEDBACK                                                        */
/* ---------------------------------------------------------------------- */

function FeedbackScreen({ go, sessionResult, pose, finishSession }) {
  const joints = sessionResult?.joints || JOINT_LABELS.map((l, i) => ({ label: l, angle: BASE_ANGLES[i], status: "good" }));
  const summary = sessionResult?.summary || { time: "10:24", calories: 58, poses: 5, avg: 82 };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <TopBar title="Personalized Feedback" onBack={() => go("score")} right={<Volume2 size={18} color={T.text} />} />

      <div style={{ overflowY: "auto", padding: "6px 20px 100px" }}>
        {/* Joint alignment card */}
        <div style={{ background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 20, padding: 18, marginTop: 10 }}>
          <p style={{ fontFamily: T.fontDisplay, fontSize: 13, fontWeight: 700, color: T.text, margin: "0 0 14px" }}>Joint Alignment</p>

          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
            <svg width="140" height="180" viewBox="0 0 140 180">
              {SKELETON_EDGES.map(([a, b], i) => {
                const scale = (v) => [v[0] * 0.5 + 0, v[1] * 0.5];
                const [x1, y1] = scale(BASE_JOINTS[a]);
                const [x2, y2] = scale(BASE_JOINTS[b]);
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={T.borderSoft} strokeWidth={2} />;
              })}
              {joints.map((j, i) => {
                const keyMap = ["lShoulder", "rShoulder", "lElbow", "rElbow", "lHip", "lKnee", "rKnee", "spine"];
                const k = keyMap[i];
                const base = BASE_JOINTS[k];
                const [x, y] = [base[0] * 0.5, base[1] * 0.5];
                return <circle key={j.label} cx={x} cy={y} r={5} fill={statusColor(j.status)} stroke="#050B07" strokeWidth={1.3} />;
              })}
            </svg>
          </div>

          {joints.map((j) => (
            <div key={j.label} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "8px 0", borderBottom: `1px solid ${T.borderSoft}`,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: 999, background: statusColor(j.status) }} />
                <span style={{ fontFamily: T.fontBody, fontSize: 12.5, color: T.text }}>{j.label}</span>
              </div>
              <span style={{ fontFamily: T.fontMono, fontSize: 12, color: T.textDim }}>{j.angle}°</span>
            </div>
          ))}

          <div style={{ display: "flex", gap: 14, marginTop: 12 }}>
            {[["Good", T.accent], ["Slight", T.warn], ["Poor", T.danger]].map(([l, c]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 7, height: 7, borderRadius: 999, background: c }} />
                <span style={{ fontFamily: T.fontBody, fontSize: 10.5, color: T.textDim }}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Feedback card */}
        <div style={{ background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 20, padding: 18, marginTop: 16 }}>
          <p style={{ fontFamily: T.fontDisplay, fontSize: 13, fontWeight: 700, color: T.text, margin: "0 0 12px" }}>Personalized Feedback</p>
          {[
            { icon: Check, color: T.accent, text: "Great! Your arms are in good alignment." },
            { icon: AlertTriangle, color: T.warn, text: "Left knee is slightly tilted outwards." },
            { icon: Target, color: T.accent, text: "Try to keep your left knee aligned with your foot." },
            { icon: Check, color: T.accent, text: "Keep your torso upright and chest open." },
          ].map((f, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <f.icon size={15} color={f.color} style={{ marginTop: 1, flexShrink: 0 }} />
              <span style={{ fontFamily: T.fontBody, fontSize: 12.5, color: T.textDim, lineHeight: 1.5 }}>{f.text}</span>
            </div>
          ))}
        </div>

        {/* Session summary */}
        <div style={{ background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 20, padding: 18, marginTop: 16 }}>
          <p style={{ fontFamily: T.fontDisplay, fontSize: 13, fontWeight: 700, color: T.text, margin: "0 0 14px" }}>Session Summary</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
            {[
              [Clock, summary.time, "Time"],
              [Zap, `${summary.calories} kcal`, "Calories"],
              [Award, summary.poses, "Poses"],
              [BarChart3, summary.avg, "Avg. Score"],
            ].map(([Icon, val, label], i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <Icon size={15} color={T.accent} style={{ marginBottom: 6 }} />
                <p style={{ fontFamily: T.fontMono, fontSize: 13, fontWeight: 700, color: T.text, margin: 0 }}>{val}</p>
                <p style={{ fontFamily: T.fontBody, fontSize: 9.5, color: T.textFaint, margin: "2px 0 0" }}>{label}</p>
              </div>
            ))}
          </div>
        </div>

        <button onClick={finishSession} style={{
          width: "100%", marginTop: 18, padding: "15px", borderRadius: 16, border: "none",
          background: T.accent, color: "#0A1206", fontFamily: T.fontBody, fontWeight: 700, fontSize: 14.5,
          cursor: "pointer",
        }}>
          Finish Session
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  SCREEN: HISTORY                                                         */
/* ---------------------------------------------------------------------- */

function HistoryScreen({ go, sessions }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <TopBar title="History" onBack={() => go("home")} />
      <div style={{ overflowY: "auto", padding: "10px 20px 100px" }}>
        {sessions.length === 0 && (
          <div style={{ textAlign: "center", marginTop: 60 }}>
            <p style={{ fontFamily: T.fontBody, fontSize: 13, color: T.textFaint }}>No sessions yet. Start practicing to see your history here.</p>
          </div>
        )}
        {sessions.map((s, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 14, background: T.card,
            border: `1px solid ${T.borderSoft}`, borderRadius: 16, padding: 14, marginBottom: 10,
          }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: T.card2, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <PoseGlyph type={s.pose.glyph} size={26} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontFamily: T.fontDisplay, fontSize: 13.5, fontWeight: 600, color: T.text, margin: 0 }}>{s.pose.sanskrit}</p>
              <p style={{ fontFamily: T.fontBody, fontSize: 11, color: T.textDim, margin: "2px 0 0" }}>{s.duration} · Score {s.overall}</p>
            </div>
            <span style={{
              fontFamily: T.fontMono, fontSize: 13, fontWeight: 700,
              color: statusColor(scoreStatus(s.overall)),
            }}>{s.overall}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  SCREEN: CALENDAR                                                        */
/* ---------------------------------------------------------------------- */

function CalendarScreen({ go, streak }) {
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const practiced = [true, true, false, true, true, true, true];
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <TopBar title="Calendar" onBack={() => go("home")} />
      <div style={{ padding: "16px 20px" }}>
        <div style={{ background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 20, padding: 18 }}>
          <p style={{ fontFamily: T.fontDisplay, fontSize: 13, fontWeight: 700, color: T.text, margin: "0 0 16px" }}>This Week</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
            {days.map((d, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <p style={{ fontFamily: T.fontBody, fontSize: 10, color: T.textFaint, margin: "0 0 8px" }}>{d}</p>
                <div style={{
                  width: 30, height: 30, borderRadius: 10, margin: "0 auto", display: "flex",
                  alignItems: "center", justifyContent: "center",
                  background: practiced[i] ? T.accentSoft : T.card2,
                  border: `1px solid ${practiced[i] ? T.accent : T.borderSoft}`,
                }}>
                  {practiced[i] && <Check size={13} color={T.accent} />}
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 18, paddingTop: 16, borderTop: `1px solid ${T.borderSoft}` }}>
            <Flame size={16} color={T.warn} />
            <span style={{ fontFamily: T.fontBody, fontSize: 12.5, color: T.textDim }}>
              <b style={{ color: T.text }}>{streak}-day streak</b> — practice today to keep it going.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  SCREEN: PROFILE                                                         */
/* ---------------------------------------------------------------------- */

function ProfileScreen({ go, streak, sessions }) {
  const totalMin = sessions.reduce((a, s) => a + s.minutes, 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <TopBar title="Profile" onBack={() => go("home")} />
      <div style={{ padding: "10px 20px 100px", overflowY: "auto" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "16px 0 8px" }}>
          <div style={{
            width: 76, height: 76, borderRadius: "50%", background: T.accentSoft,
            border: `2px solid ${T.accent}`, display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: T.fontDisplay, fontSize: 24, fontWeight: 700, color: T.accent,
          }}>YS</div>
          <p style={{ fontFamily: T.fontDisplay, fontSize: 17, fontWeight: 700, color: T.text, margin: "12px 0 2px" }}>Yoga Sadhak</p>
          <p style={{ fontFamily: T.fontBody, fontSize: 12, color: T.textDim, margin: 0 }}>Intermediate practitioner</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 18 }}>
          {[
            ["Streak", `${streak}d`],
            ["Sessions", sessions.length],
            ["Minutes", totalMin],
          ].map(([l, v]) => (
            <div key={l} style={{ background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 16, padding: 14, textAlign: "center" }}>
              <p style={{ fontFamily: T.fontMono, fontSize: 17, fontWeight: 700, color: T.accent, margin: 0 }}>{v}</p>
              <p style={{ fontFamily: T.fontBody, fontSize: 10.5, color: T.textDim, margin: "4px 0 0" }}>{l}</p>
            </div>
          ))}
        </div>

        <div style={{ background: T.card, border: `1px solid ${T.borderSoft}`, borderRadius: 18, padding: 4, marginTop: 18 }}>
          {["Goals & preferences", "Experience level", "Notifications", "About YogaSense AI"].map((row, i, arr) => (
            <button key={row} style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
              background: "none", border: "none", padding: "13px 12px",
              borderBottom: i < arr.length - 1 ? `1px solid ${T.borderSoft}` : "none", cursor: "pointer",
            }}>
              <span style={{ fontFamily: T.fontBody, fontSize: 13, color: T.text }}>{row}</span>
              <ArrowRight size={14} color={T.textFaint} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  APP ROOT                                                                */
/* ---------------------------------------------------------------------- */

export default function App() {
  const [screen, setScreen] = useState("home");
  const [selectedId, setSelectedId] = useState("p2");
  const [streak, setStreak] = useState(7);
  const [goalMin, setGoalMin] = useState(20);
  const [sessionResult, setSessionResult] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [trend, setTrend] = useState(BASE_TREND);

  const pose = POSES.find((p) => p.id === selectedId) || POSES[1];

  const go = useCallback((s) => {
    if (s === "live" && !selectedId) return;
    setScreen(s);
  }, [selectedId]);

  const onFinishSession = (seconds) => {
    const overall = jitter(85, 14);
    const breakdown = BASE_BREAKDOWN.map((b) => jitter(b, 12));
    breakdown[0] = overall;
    const joints = JOINT_LABELS.map((label, i) => {
      const angle = BASE_ANGLES[i] + Math.round((Math.random() - 0.5) * 8);
      const status = i === 5 && Math.random() > 0.4 ? "slight" : Math.random() > 0.9 ? "slight" : "good";
      return { label, angle, status };
    });
    const minutes = Math.max(1, Math.round(seconds / 60));
    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");
    const result = {
      overall, breakdown, joints,
      summary: { time: `${mm}:${ss}`, calories: Math.round(minutes * 5.4) || 58, poses: 5, avg: overall },
      minutes,
    };
    setSessionResult(result);
    setTrend((t) => [...t.slice(1), overall]);
    setGoalMin((m) => Math.min(30, m + minutes));
    setScreen("score");
  };

  const finishSession = () => {
    if (sessionResult) {
      setSessions((s) => [{ pose, overall: sessionResult.overall, duration: sessionResult.summary.time, minutes: sessionResult.minutes }, ...s]);
      setStreak((s) => s); // streak already active today
    }
    setSessionResult(null);
    setScreen("home");
  };

  let body;
  if (screen === "home") body = <HomeScreen go={go} streak={streak} goalMin={goalMin} historyCount={sessions.length} />;
  else if (screen === "library") body = <LibraryScreen go={go} selectedId={selectedId} setSelectedId={setSelectedId} />;
  else if (screen === "live") body = <LiveScreen go={go} pose={pose} onFinishSession={onFinishSession} />;
  else if (screen === "score") body = <ScoreScreen go={go} sessionResult={sessionResult} trend={trend} />;
  else if (screen === "feedback") body = <FeedbackScreen go={go} sessionResult={sessionResult} pose={pose} finishSession={finishSession} />;
  else if (screen === "history") body = <HistoryScreen go={go} sessions={sessions} />;
  else if (screen === "calendar") body = <CalendarScreen go={go} streak={streak} />;
  else if (screen === "profile") body = <ProfileScreen go={go} streak={streak} sessions={sessions} />;

  const showNav = !["live", "feedback"].includes(screen);

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "radial-gradient(ellipse at top, #0C1A12 0%, #050907 60%)", padding: "24px 0",
      fontFamily: T.fontBody,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
        * { box-sizing: border-box; }
        input::placeholder { color: ${T.textFaint}; }
        ::-webkit-scrollbar { width: 0; height: 0; }
      `}</style>
      <div style={{
        width: 390, height: 780, background: T.bg, borderRadius: 40, overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 40px 90px rgba(0,0,0,0.55)",
        display: "flex", flexDirection: "column", position: "relative",
      }}>
        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
          {body}
        </div>
        {showNav && <BottomNav screen={screen} go={go} />}
      </div>
    </div>
  );
}