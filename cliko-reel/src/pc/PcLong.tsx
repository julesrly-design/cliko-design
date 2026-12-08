// Vidéo longue Mile Zero « When Is GTA 6 Coming to PC? » — 1920×1080, ~4 min, 9 chapitres.
// Fonds : images officielles Rockstar + gameplay PS5 de l'utilisateur, en fondu enchaîné avec zoom lent.
// Graphiques calés sur les mots de la voix off (src/pc/alignment.json).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import "../brand";
import { FONT } from "../brand";
import align from "./alignment.json";

export const PC_FPS = 30;
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const M = { ink: "#0d0d0f", paper: "#f1ece3", gold: "#d9a35b", red: "#ff3b4e", green: "#4ade80", dim: "rgba(241,236,227,.62)", panel: "rgba(13,13,15,.78)" };
type Word = { text: string; start: number; end: number; scene: string };
type Scene = { scene: string; title: string; start: number; end: number };
const WORDS = align.words as Word[];
const SCENES = align.scenes as Scene[];
export const PC_TOTAL = Math.ceil((SCENES[SCENES.length - 1].end + 2.5) * PC_FPS);
const expo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
const fr = (s: number) => Math.round(s * PC_FPS);
const sc = (id: string) => SCENES.find((s) => s.scene === id)!;
const sFrom = (id: string) => (id === "hook" ? 0 : fr(sc(id).start) - 10);
const sTo = (id: string) => {
  const i = SCENES.findIndex((s) => s.scene === id);
  return i === SCENES.length - 1 ? PC_TOTAL : fr(SCENES[i + 1].start) - 10;
};
// frame d'un mot (n-ième occurrence dans la scène)
const w = (scene: string, re: RegExp, nth = 0) => {
  const ws = WORDS.filter((x) => x.scene === scene && re.test(x.text));
  return fr(ws[Math.min(nth, ws.length - 1)].start);
};
const useIn = (at: number, d = 10) => expo(Math.min(1, Math.max(0, (useCurrentFrame() - at) / d)));

// --- fonds ---------------------------------------------------------------------------------
const BG: Record<string, string[]> = {
  hook: ["vcsign", "my_night", "jl_conv", "vcnight"],
  confirmed: ["jl_dock", "vcaerial", "jl_car", "vcskyline", "lucia"],
  history: ["marina", "vcsunset", "keys", "gellhorn", "swamp"],
  rumors: ["vcnight2", "jason", "gasnight", "jl_drive", "motel"],
  why: ["my_car", "my_ammu", "chase", "jl_atv"],
  leak: ["jl_heist", "jl_rob", "jl_gun", "jl_road"],
  update: ["vcnight", "chase", "jl_drive"],
  prediction: ["tower", "keys", "jl_kiss", "vcskyline"],
  outro: ["my_night", "vcsign"],
};
const DARK: Record<string, number> = { hook: 0.25, confirmed: 0.45, history: 0.62, rumors: 0.6, why: 0.45, leak: 0.6, update: 0.62, prediction: 0.55, outro: 0.4 };
type Slot = { img: string; from: number; to: number; k: number; scene: string };
const SLOTS: Slot[] = [];
SCENES.forEach((s) => {
  const imgs = BG[s.scene]; const a = sFrom(s.scene), b = sTo(s.scene); const len = (b - a) / imgs.length;
  imgs.forEach((img, i) => SLOTS.push({ img, from: Math.round(a + i * len), to: Math.round(a + (i + 1) * len), k: SLOTS.length, scene: s.scene }));
});
const Background: React.FC = () => {
  const f = useCurrentFrame();
  const visible = SLOTS.filter((s) => f >= s.from - 1 && f < s.to + 14);
  return (
    <AbsoluteFill style={{ background: M.ink, overflow: "hidden" }}>
      {visible.map((s) => {
        const t = (f - s.from) / (s.to - s.from + 14);
        const op = interpolate(f, [s.from, s.from + 14], [0, 1], CL);
        const zin = s.k % 2 === 0;
        const z = zin ? 1.04 + 0.08 * t : 1.12 - 0.08 * t;
        const px = (s.k % 3 - 1) * 30 * t;
        const mine = s.img.startsWith("my_");
        return (
          <AbsoluteFill key={s.k} style={{ opacity: s.from === 0 ? 1 : op }}>
            <Img src={staticFile(`pc/img/${s.img}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z}) translateX(${px}px)` }} />
            <div style={{ position: "absolute", right: 40, bottom: 150, fontFamily: FONT.mono, fontSize: 18, color: M.dim, background: "rgba(0,0,0,.45)", padding: "3px 10px" }}>{mine ? "My gameplay · PS5" : "Image: Rockstar Games"}</div>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
const Shade: React.FC = () => {
  const f = useCurrentFrame();
  const cur = SCENES.find((s) => f >= sFrom(s.scene) && f < sTo(s.scene)) ?? SCENES[0];
  const prev = SCENES[SCENES.indexOf(cur) - 1];
  const d = prev ? interpolate(f, [sFrom(cur.scene), sFrom(cur.scene) + 20], [DARK[prev.scene], DARK[cur.scene]], CL) : DARK[cur.scene];
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(10,10,12,${d})` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,.6) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, transparent 18%, transparent 72%, rgba(0,0,0,.75) 100%)" }} />
    </>
  );
};

// --- habillage -----------------------------------------------------------------------------
const Brand: React.FC = () => {
  const f = useCurrentFrame();
  const i = SCENES.findIndex((s) => f >= sFrom(s.scene) && f < sTo(s.scene));
  const s = SCENES[Math.max(0, i)];
  return (
    <>
      <div style={{ position: "absolute", left: 60, top: 46, fontFamily: FONT.mono }}>
        <div style={{ color: M.paper, fontSize: 26, fontWeight: 700, letterSpacing: 7 }}>MILE ZERO</div>
        {i > 0 && <div style={{ marginTop: 6, color: M.gold, fontSize: 20, fontWeight: 700, letterSpacing: 3 }}>{String(i).padStart(2, "0")} · {s.title.toUpperCase()}</div>}
      </div>
      <div style={{ position: "absolute", right: 60, top: 40, width: 70, height: 90, background: M.paper, borderRadius: 8, border: `4px solid ${M.ink}`, boxShadow: `0 0 0 3px ${M.paper}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, color: M.ink }}>
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1 }}>MILE</div>
        <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1, letterSpacing: -2 }}>PC</div>
      </div>
      {/* progression par chapitre */}
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 34, display: "flex", gap: 8 }}>
        {SCENES.map((x) => {
          const a = sFrom(x.scene), b = sTo(x.scene);
          const p = interpolate(f, [a, b], [0, 1], CL);
          return (
            <div key={x.scene} style={{ flex: b - a, height: 6, background: "rgba(241,236,227,.18)" }}>
              <div style={{ width: `${p * 100}%`, height: "100%", background: M.gold }} />
            </div>
          );
        })}
      </div>
    </>
  );
};
const ChapterCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {SCENES.map((s, i) => {
        if (i === 0) return null;
        const a = fr(s.start) - 6;
        if (f < a - 4 || f > a + 70) return null;
        const p = expo(Math.min(1, Math.max(0, (f - a) / 10)));
        const out = interpolate(f, [a + 56, a + 70], [1, 0], CL);
        return (
          <div key={s.scene} style={{ position: "absolute", left: 120, top: 360, opacity: out }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 900, fontSize: 230, color: M.gold, lineHeight: 0.85, letterSpacing: -12, transform: `translateX(${(1 - p) * -80}px)`, opacity: p }}>{String(i).padStart(2, "0")}</div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontFamily: FONT.display, fontWeight: 900, fontSize: 96, color: M.paper, textTransform: "uppercase", letterSpacing: -3, transform: `translateY(${(1 - p) * 100}%)` }}>{s.title}</div>
            </div>
            <div style={{ height: 8, width: 360 * p, background: M.gold, marginTop: 14 }} />
          </div>
        );
      })}
    </>
  );
};

// --- sous-titres ---------------------------------------------------------------------------
const KEY = /^(GTA|6|PC|PlayStation|Xbox|Rockstar|Take-Two|Zelnick|2008|2013|2015|2018|2019|2027|eight|19|GamesBeat|Pachter|209|leak|fake|scam|malware|DMCA|GitHub|December|commercial|release|prediction|Subscribe|Mile|Zero)/i;
const chunks: Word[][] = [];
{
  let cur: Word[] = [];
  WORDS.forEach((x, i) => {
    cur.push(x);
    const n = WORDS[i + 1];
    const len = cur.map((y) => y.text).join(" ").length;
    if (!n || n.scene !== x.scene || (/[.!?…]$/.test(x.text) && len > 12) || len + n.text.length > 44 || n.start - x.end > 0.5) { chunks.push(cur); cur = []; }
  });
}
const Subs: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / PC_FPS;
  const i = chunks.findIndex((c, k) => s >= c[0].start - 0.05 && (k === chunks.length - 1 || s < chunks[k + 1][0].start - 0.05));
  if (i < 0) return null;
  const c = chunks[i];
  if (s > c[c.length - 1].end + 0.5) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 80, display: "flex", justifyContent: "center" }}>
      <div style={{ maxWidth: 1300, textAlign: "center", background: "rgba(0,0,0,.55)", padding: "10px 26px", borderRadius: 10 }}>
        {c.map((x, k) => (
          <span key={k} style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 46, color: KEY.test(x.text) ? M.gold : M.paper, opacity: s >= x.start - 0.02 ? 1 : 0.55 }}>{x.text} </span>
        ))}
      </div>
    </div>
  );
};

// --- graphiques par chapitre ----------------------------------------------------------------
const Panel: React.FC<{ at: number; x: number; y: number; w: number; children: React.ReactNode; until?: number; accent?: string }> = ({ at, x, y, w: width, children, until, accent = M.gold }) => {
  const f = useCurrentFrame();
  const p = useIn(at, 12);
  if (f < at || (until !== undefined && f > until + 12)) return null;
  const out = until !== undefined ? interpolate(f, [until, until + 12], [1, 0], CL) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, width, background: M.panel, borderLeft: `8px solid ${accent}`, padding: "26px 34px", opacity: p * out, transform: `translateY(${(1 - p) * 40}px)`, boxShadow: "0 20px 60px rgba(0,0,0,.5)", fontFamily: FONT.display, color: M.paper }}>
      {children}
    </div>
  );
};
const Row: React.FC<{ at: number; ok: boolean | "warn"; label: string; size?: number }> = ({ at, ok, label, size = 46 }) => {
  const f = useCurrentFrame();
  const p = useIn(at, 8);
  if (f < at) return <div style={{ height: size * 1.45 }} />;
  const col = ok === true ? M.green : ok === "warn" ? M.gold : M.red;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: p, transform: `translateX(${(1 - p) * 30}px)`, fontSize: size, fontWeight: 900, lineHeight: 1.45 }}>
      <span style={{ display: "inline-flex", width: size * 1.1, height: size * 1.1, borderRadius: 8, background: col, color: M.ink, alignItems: "center", justifyContent: "center", fontSize: size * 0.8 }}>{ok === true ? "✓" : ok === "warn" ? "!" : "✕"}</span>
      <span>{label}</span>
    </div>
  );
};
const Tag: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <span style={{ display: "inline-block", fontFamily: FONT.mono, fontSize: 22, fontWeight: 700, letterSpacing: 3, color: M.ink, background: color, padding: "4px 12px", marginBottom: 12 }}>{text}</span>
);

const Confirmed: React.FC = () => {
  const A = {
    ps: w("confirmed", /^PlayStation/), xb: w("confirmed", /^Xbox/), no: w("confirmed", /^There/), nodate: w("confirmed", /^date/),
    zel: w("confirmed", /^Zelnick/), any: w("confirmed", /^announcement/),
  };
  return (
    <>
      <Panel at={A.ps - 6} x={1060} y={250} w={720} until={A.zel - 10}>
        <Tag text="PLATFORMS · NOV 19, 2026" color={M.gold} />
        <Row at={A.ps} ok label="PlayStation 5" />
        <Row at={A.xb} ok label="Xbox Series X|S" />
        <Row at={A.no} ok={false} label="PC — not announced" />
        <Row at={A.nodate} ok={false} label="No date · no specs" size={36} />
      </Panel>
      <Panel at={A.zel} x={1000} y={300} w={800}>
        <Tag text="TAKE-TWO CEO · STRAUSS ZELNICK" color={M.gold} />
        <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.1 }}>PC is “more and more important”</div>
        {useCurrentFrame() >= A.any && <div style={{ fontSize: 34, marginTop: 18, color: M.gold, fontWeight: 800 }}>→ Any announcement will come from Rockstar</div>}
      </Panel>
    </>
  );
};

const History: React.FC = () => {
  const f = useCurrentFrame();
  const rows: [string, string, number, number][] = [
    ["GTA IV", "Apr 2008 → Dec 2008", 8, w("history", /^GTA/, 0)],
    ["GTA V", "Sep 2013 → Apr 2015", 19, w("history", /^GTA/, 1)],
    ["RDR 2", "Oct 2018 → Nov 2019", 13, w("history", /^Red/)],
  ];
  const q = w("history", /^pattern/);
  return (
    <Panel at={rows[0][3] - 8} x={160} y={250} w={1600}>
      <Tag text="CONSOLE → PC · MONTHS OF WAITING" color={M.gold} />
      {rows.map(([n, d, m, at]) => {
        const p = expo(Math.min(1, Math.max(0, (f - at) / 24)));
        return (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 30, height: 110, opacity: f >= at ? 1 : 0.15 }}>
            <div style={{ width: 200, fontSize: 52, fontWeight: 900 }}>{n}</div>
            <div style={{ flex: 1, position: "relative", height: 60, background: "rgba(241,236,227,.1)" }}>
              <div style={{ width: `${(m / 20) * 100 * p}%`, height: "100%", background: M.gold }} />
              <div style={{ position: "absolute", left: 20, top: 12, fontFamily: FONT.mono, fontSize: 24, color: M.ink, fontWeight: 700, opacity: p > 0.5 ? 1 : 0 }}>{d}</div>
            </div>
            <div style={{ width: 200, textAlign: "right", fontSize: 56, fontWeight: 900, color: M.gold }}>{Math.round(m * p)} mo</div>
          </div>
        );
      })}
      <div style={{ display: "flex", alignItems: "center", gap: 30, height: 110, opacity: f >= q ? 1 : 0.15 }}>
        <div style={{ width: 200, fontSize: 52, fontWeight: 900, color: M.red }}>GTA VI</div>
        <div style={{ flex: 1, height: 60, border: `4px dashed ${M.red}`, display: "flex", alignItems: "center", paddingLeft: 20, fontFamily: FONT.mono, fontSize: 24, color: M.paper }}>Nov 2026 → ???</div>
        <div style={{ width: 200, textAlign: "right", fontSize: 56, fontWeight: 900, color: M.red }}>?</div>
      </div>
    </Panel>
  );
};

const Rumors: React.FC = () => {
  const gb = w("rumors", /^GamesBeat/), pa = w("rumors", /^Pachter/), nc = w("rumors", /^comment/);
  return (
    <>
      <Panel at={gb} x={140} y={260} w={780} accent={M.red}>
        <Tag text="RUMOR · NOT CONFIRMED" color={M.red} />
        <div style={{ fontSize: 40, fontWeight: 800, color: M.dim }}>GamesBeat · 4 industry sources</div>
        <div style={{ fontSize: 110, fontWeight: 900, color: M.gold, lineHeight: 1.05 }}>Q1 2027</div>
        {useCurrentFrame() >= nc && <div style={{ fontSize: 32, fontWeight: 800, marginTop: 6 }}>Rockstar: no comment</div>}
      </Panel>
      <Panel at={pa} x={1000} y={360} w={780} accent={M.gold}>
        <Tag text="ANALYST OPINION" color={M.gold} />
        <div style={{ fontSize: 40, fontWeight: 800, color: M.dim }}>Michael Pachter</div>
        <div style={{ fontSize: 86, fontWeight: 900, color: M.gold, lineHeight: 1.05 }}>6–7 months</div>
        <div style={{ fontSize: 32, fontWeight: 800 }}>after console launch</div>
      </Panel>
    </>
  );
};

const Why: React.FC = () => {
  const a = w("why", /^hardware/), b = w("why", /^Piracy/), c = w("why", /^business/), d = w("why", /^twice/, 1);
  return (
    <Panel at={a - 10} x={1040} y={240} w={760}>
      <Tag text="WHY PC PLAYERS WAIT" color={M.gold} />
      <Row at={a} ok="warn" label="Optimization: 1000s of PCs" size={42} />
      <Row at={b} ok="warn" label="Piracy & cheating risk" size={42} />
      <Row at={c} ok="warn" label="Two launches = two hypes" size={42} />
      <Row at={d} ok="warn" label="Many buy it twice" size={42} />
    </Panel>
  );
};

const Leak: React.FC = () => {
  const f = useCurrentFrame();
  const cl = w("leak", /^Cyber/), gb = w("leak", /^209/), re = w("leak", /^reality/), ex = w("leak", /^executable/), em = w("leak", /^emulator/), lg = w("leak", /^legal/), dl = w("leak", /^download/), fk = w("leak", /^scam/);
  return (
    <>
      <Panel at={cl} x={140} y={250} w={700} until={dl - 6} accent={M.red}>
        <Tag text="LEAK CLAIM · CYBERLEEK" color={M.red} />
        <div style={{ fontSize: 46, fontWeight: 900 }}>Xbox build of GTA 6</div>
        {f >= gb && <div style={{ fontSize: 120, fontWeight: 900, color: M.gold, lineHeight: 1.05 }}>~209 GB</div>}
        <div style={{ fontSize: 30, color: M.dim, fontWeight: 700 }}>“PC within a week”</div>
      </Panel>
      <Panel at={re} x={960} y={300} w={820} until={dl - 6}>
        <Tag text="REALITY CHECK" color={M.gold} />
        <Row at={ex} ok={false} label="Main executable missing" size={40} />
        <Row at={em} ok={false} label="No Xbox Series emulator" size={40} />
        <Row at={lg} ok="warn" label="Rockstar: legal action" size={40} />
      </Panel>
      {f >= dl && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: `scale(${2 - expo(Math.min(1, (f - dl) / 7))}) rotate(-3deg)`, border: `12px solid ${M.red}`, background: "rgba(13,13,15,.85)", padding: "30px 60px", textAlign: "center", fontFamily: FONT.display, boxShadow: `0 0 80px ${M.red}88` }}>
            <div style={{ fontSize: 44, fontWeight: 900, color: M.paper }}>⚠ “GTA 6 PC DOWNLOAD”</div>
            <div style={{ fontSize: 170, fontWeight: 900, color: M.red, lineHeight: 1 }}>= FAKE</div>
            {f >= fk && <div style={{ fontSize: 50, fontWeight: 900, color: M.gold, letterSpacing: 6 }}>SCAM · MALWARE</div>}
          </div>
        </AbsoluteFill>
      )}
    </>
  );
};

const Update: React.FC = () => {
  const f = useCurrentFrame();
  const d = w("update", /^December/), th = w("update", /^thousands/), pr = w("update", /^prior/), off = w("update", /^official/), sig = w("update", /^strongest/);
  const hl = interpolate(f, [pr, pr + 40], [0, 100], CL);
  return (
    <>
      <Panel at={d - 6} x={220} y={210} w={1480}>
        <Tag text="DMCA NOTICE → GITHUB · DEC 1, 2026" color={M.gold} />
        <div style={{ fontFamily: FONT.mono, fontSize: 30, color: M.dim, lineHeight: 1.5 }}>From: Take-Two Interactive<br />Re: unofficial GTA VI PC projects</div>
        {f >= th && <div style={{ fontSize: 44, fontWeight: 900, marginTop: 10 }}>Thousands of repositories taken down</div>}
        {f >= pr && (
          <div style={{ marginTop: 20, fontSize: 62, fontWeight: 900, lineHeight: 1.2 }}>
            “…prior to{" "}
            <span style={{ background: `linear-gradient(90deg, ${M.gold} ${hl}%, transparent ${hl}%)`, color: hl > 50 ? M.ink : M.paper, padding: "0 8px" }}>Take-Two's commercial release</span>”
          </div>
        )}
      </Panel>
      {f >= off && (
        <div style={{ position: "absolute", left: 220, top: 760, display: "flex", gap: 30, fontFamily: FONT.display, fontWeight: 900 }}>
          <div style={{ fontSize: 40, padding: "10px 24px", border: `5px solid ${M.dim}`, color: M.dim }}>NOT AN ANNOUNCEMENT</div>
          {f >= sig && <div style={{ fontSize: 40, padding: "10px 24px", background: M.gold, color: M.ink, transform: `scale(${0.8 + 0.2 * expo(Math.min(1, (f - sig) / 8))})` }}>STRONGEST SIGN YET</div>}
        </div>
      )}
    </>
  );
};

const Prediction: React.FC = () => {
  const f = useCurrentFrame();
  const ru = w("prediction", /^rumors/), pat = w("prediction", /^pattern/), my = w("prediction", /^prediction/);
  const q = ["Q1", "Q2", "Q3", "Q4"];
  const band = (from: number, to: number, at: number, col: string, label: string, top: number) => {
    const p = expo(Math.min(1, Math.max(0, (f - at) / 16)));
    if (f < at) return null;
    return (
      <div style={{ position: "absolute", left: `${from * 25}%`, width: `${(to - from) * 25 * p}%`, top, height: 70, background: col, display: "flex", alignItems: "center", paddingLeft: 18, fontFamily: FONT.mono, fontSize: 24, fontWeight: 700, color: M.ink, overflow: "hidden", whiteSpace: "nowrap" }}>{label}</div>
    );
  };
  return (
    <>
      <Panel at={ru - 8} x={160} y={250} w={1600}>
        <Tag text="GTA 6 PC · RELEASE WINDOW" color={M.gold} />
        <div style={{ position: "relative", height: 260, marginTop: 10 }}>
          <div style={{ display: "flex" }}>{q.map((x) => <div key={x} style={{ flex: 1, borderLeft: `3px solid rgba(241,236,227,.3)`, paddingLeft: 14, fontSize: 40, fontWeight: 900 }}>{x} 2027</div>)}</div>
          {band(0, 1, ru, M.red, "RUMOR · GamesBeat", 80)}
          {band(1.2, 3.8, pat, M.gold, "ROCKSTAR'S USUAL PATTERN", 170)}
        </div>
      </Panel>
      {f >= my && (
        <div style={{ position: "absolute", left: 160, top: 660, fontFamily: FONT.display, fontWeight: 900, display: "flex", alignItems: "baseline", gap: 30, opacity: expo(Math.min(1, (f - my) / 10)) }}>
          <div style={{ fontSize: 46, color: M.paper }}>MY CALL:</div>
          <div style={{ fontSize: 150, color: M.gold, lineHeight: 1 }}>2027</div>
          <div style={{ fontSize: 40, color: M.dim }}>announcement first</div>
        </div>
      )}
    </>
  );
};

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const c = w("outro", /^comments/), sub = w("outro", /^Subscribe/);
  const press = f >= sub + 18 && f < sub + 26;
  const done = f >= sub + 22;
  const p = spring({ frame: f - sub, fps: PC_FPS, config: { damping: 12 } });
  return (
    <>
      <Panel at={w("outro", /^Would/)} x={200} y={270} w={1520}>
        <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.1 }}>Wait for PC… or already playing on console?</div>
        {f >= c && <div style={{ fontSize: 40, color: M.gold, fontWeight: 800, marginTop: 14 }}>💬 Tell me in the comments</div>}
      </Panel>
      {f >= sub && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", transform: `scale(${p * (press ? 0.93 : 1)})` }}>
          <div style={{ fontFamily: FONT.display, fontWeight: 900, fontSize: 64, padding: "20px 60px", borderRadius: 50, background: done ? "#333" : M.red, color: "#fff", letterSpacing: 2 }}>{done ? "SUBSCRIBED ✓" : "SUBSCRIBE"}</div>
        </div>
      )}
    </>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const notPC = w("hook", /^PC\.?$/), when = w("hook", /^when/);
  return (
    <>
      <div style={{ position: "absolute", left: 120, top: 300, fontFamily: FONT.display, fontWeight: 900, textTransform: "uppercase" }}>
        <div style={{ fontSize: 150, color: M.paper, lineHeight: 0.95, letterSpacing: -5, opacity: useIn(0, 8) }}>GTA 6 is out</div>
        {f >= notPC && <div style={{ fontSize: 150, color: M.red, lineHeight: 0.95, letterSpacing: -5, transform: `scale(${2 - expo(Math.min(1, (f - notPC) / 6))})`, transformOrigin: "0 50%" }}>…not on PC</div>}
        {f >= when && <div style={{ fontSize: 90, color: M.gold, marginTop: 30, letterSpacing: -2, opacity: expo(Math.min(1, (f - when) / 8)) }}>So when?</div>}
      </div>
    </>
  );
};

const VIEWS: Record<string, React.FC> = { hook: Hook, confirmed: Confirmed, history: History, rumors: Rumors, why: Why, leak: Leak, update: Update, prediction: Prediction, outro: Outro };

export const PcLong: React.FC<{ sound: boolean }> = ({ sound }) => {
  const f = useCurrentFrame();
  const cur = SCENES.find((s) => f >= sFrom(s.scene) && f < sTo(s.scene)) ?? SCENES[0];
  const V = VIEWS[cur.scene];
  const flash = cur.scene === "hook" ? 0 : interpolate(f - sFrom(cur.scene), [0, 4], [0.25, 0], CL);
  return (
    <AbsoluteFill style={{ background: M.ink }}>
      <Background />
      <Shade />
      <V />
      <ChapterCard />
      <Brand />
      <Subs />
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
      {sound && <Audio src={staticFile("pc/mix.wav")} />}
    </AbsoluteFill>
  );
};
