// Miniature 1280×720 de la vidéo longue « When Is GTA 6 Coming to PC? »
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import "../brand";
import { FONT } from "../brand";

const M = { ink: "#0d0d0f", paper: "#f1ece3", gold: "#d9a35b", red: "#ff3b4e", green: "#4ade80" };
const Plat: React.FC<{ name: string; ok: boolean }> = ({ name, ok }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(13,13,15,.85)", padding: "10px 20px", borderLeft: `8px solid ${ok ? M.green : M.red}`, fontFamily: FONT.display, fontWeight: 900, fontSize: 40, color: M.paper }}>
    <span style={{ color: ok ? M.green : M.red }}>{ok ? "✓" : "✕"}</span>{name}
  </div>
);
export const PcThumb: React.FC = () => (
  <AbsoluteFill style={{ background: M.ink, overflow: "hidden" }}>
    <Img src={staticFile("pc/img/jl_conv.jpg")} style={{ position: "absolute", right: -180, top: 0, height: 720, width: 1280, objectFit: "cover", transform: "scale(1.15)", transformOrigin: "80% 40%" }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(13,13,15,.97) 0%, rgba(13,13,15,.85) 38%, rgba(13,13,15,.1) 70%)" }} />
    <div style={{ position: "absolute", left: 50, top: 40, fontFamily: FONT.mono, fontWeight: 700, fontSize: 22, letterSpacing: 6, color: M.paper }}>MILE ZERO</div>
    <div style={{ position: "absolute", left: 46, top: 90, fontFamily: FONT.display, fontWeight: 900, textTransform: "uppercase", lineHeight: 0.9 }}>
      <div style={{ fontSize: 150, color: M.paper, letterSpacing: -6 }}>GTA 6</div>
      <div style={{ fontSize: 170, color: M.gold, letterSpacing: -7 }}>ON PC?</div>
      <div style={{ display: "inline-block", marginTop: 18, fontSize: 64, color: M.ink, background: M.red, padding: "6px 22px", letterSpacing: -1, transform: "rotate(-3deg)" }}>WHEN?!</div>
    </div>
    <div style={{ position: "absolute", left: 50, bottom: 40, display: "flex", gap: 14 }}>
      <Plat name="PS5" ok />
      <Plat name="XBOX" ok />
      <Plat name="PC" ok={false} />
    </div>
  </AbsoluteFill>
);
