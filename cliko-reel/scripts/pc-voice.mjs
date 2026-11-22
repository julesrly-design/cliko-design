// Voix off de la vidéo longue « GTA 6 PC » : 1 requête ElevenLabs par chapitre (un échec ne perd pas tout),
// fichiers public/pc/parts/<n>.mp3 + <n>.json (mots horodatés). Les chapitres déjà générés sont conservés.
import { existsSync } from "node:fs";
import { api, save, MODEL } from "./eleven.mjs";
import script from "../src/pc/script.json" with { type: "json" };

const voiceId = process.env.VOICE_ID ?? script.voiceId;
for (const [n, p] of script.parts.entries()) {
  const out = `public/pc/parts/${n}`;
  if (existsSync(`${out}.json`)) continue;
  const res = await api(`/v1/text-to-speech/${voiceId}/with-timestamps`, {
    method: "POST",
    query: { output_format: "mp3_44100_128" },
    body: { text: p.say, model_id: MODEL, language_code: "en", voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.45, use_speaker_boost: true } },
  });
  await save(`${out}.mp3`, Buffer.from(res.audio_base64, "base64"));
  const a = res.normalized_alignment ?? res.alignment;
  const words = []; let cur = null;
  a.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) { cur = null; return; }
    if (!cur) { cur = { text: "", start: a.character_start_times_seconds[i], end: 0 }; words.push(cur); }
    cur.text += ch; cur.end = a.character_end_times_seconds[i];
  });
  await save(`${out}.json`, JSON.stringify({ scene: p.scene, title: p.title, words }));
}
