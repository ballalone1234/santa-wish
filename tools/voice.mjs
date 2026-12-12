// Character voices: ONE ElevenLabs take per character per language (all of that character's lines, one per row),
// then cut per line -> app/voice/<lang>/<id>.mp3.   Run: node tools/voice.mjs   (needs ffmpeg on PATH)
// A take is bought again only when its text or voice changes (kept in tools/takes/).
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), app = path.join(here, '..');
const LINES = JSON.parse(readFileSync(path.join(app, 'src/lines.json'), 'utf8'));
const VOICE = { // [th, en]
  santa: ['jucSqawHKM1rUNf78oZQ', 'pqHfZKP75CvOlQylNhV4'], // Duang (Thai storyteller) / Bill (old, warm)
  ellie: ['iTqcz0mjbxzCZAfsqojU', 'cgSgspJ2msm6clMCkdW9'], // Nao (cute child) / Jessica (playful, bright)
  rudy: ['Q0Et7LOU7VpeoeCRQAVS', 'Q0Et7LOU7VpeoeCRQAVS']   // Derek (fun, energetic)
};
const TAG = { santa: '[jolly] ', ellie: '[cheerful] ', rudy: '[excited] ' };
const SR = 44100, MODEL = 'eleven_v4';
const ENV = process.env.SANTA_ENV || 'D:/AiAnimationSkill/project-inw/.env';

async function buy(name, text, voice, lang) {
  const base = path.join(here, 'takes', name), old = existsSync(base + '.json') && JSON.parse(readFileSync(base + '.json', 'utf8'));
  if (old && old.text === text && old.voice === voice && existsSync(base + '.mp3')) return old;
  try { process.loadEnvFile(ENV); } catch { /* no .env */ }
  if (!process.env.ELEVENLABS_API_KEY) throw new Error('no ELEVENLABS_API_KEY');
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ text, model_id: MODEL, language_code: lang, seed: 1001, voice_settings: { stability: 0.5, similarity_boost: 0.8 } }) });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const d = await r.json(), take = { text, voice, alignment: d.alignment };
  mkdirSync(path.join(here, 'takes'), { recursive: true }); writeFileSync(base + '.mp3', Buffer.from(d.audio_base64, 'base64')); writeFileSync(base + '.json', JSON.stringify(take));
  console.log(`bought ${name}: ${text.length} characters`); return take;
}

let spent = 0;
for (const [li, lang] of ['th', 'en'].entries()) for (const who of Object.keys(VOICE)) {
  const ids = Object.keys(LINES).filter(id => LINES[id].who === who), text = ids.map(id => TAG[who] + LINES[id][lang]).join('\n');
  const name = `${lang}-${who}`, { alignment: A } = await buy(name, text, VOICE[who][li], lang); spent += text.length;
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(here, 'takes', name + '.mp3'), '-f', 's16le', '-ac', '1', '-ar', `${SR}`, '-'], { maxBuffer: 1 << 28 });
  const x = new Int16Array(b.buffer, b.byteOffset, b.length >> 1), st = A.character_start_times_seconds, en = A.character_end_times_seconds;
  const rows = [[]]; A.characters.forEach((c, i) => (c === '\n' ? rows.push([]) : rows.at(-1).push(i)));
  if (rows.length !== ids.length) throw new Error(`${name}: take has ${rows.length} rows, script has ${ids.length}`);
  const level = t => { let q = 0; const i0 = Math.round(t * SR); for (let i = i0; i < i0 + SR / 100 && i < x.length; i++) q += x[i] * x[i]; return 10 * Math.log10(q / (SR / 100) + 1); };
  const quietest = (a, c) => { let best = (a + c) / 2, v = Infinity; for (let t = a; t + 0.01 <= c; t += 0.005) { const l = level(t); if (l < v) { v = l; best = t + 0.005; } } return best; };
  mkdirSync(path.join(app, 'voice', lang), { recursive: true });
  rows.forEach((idx, k) => {
    const lo = k ? quietest(en[rows[k - 1].at(-1)], st[idx[0]]) : 0, hi = k < rows.length - 1 ? quietest(en[idx.at(-1)], st[rows[k + 1][0]]) : x.length / SR;
    const L = []; for (let t = lo; t + 0.01 <= hi; t += 0.01) L.push(level(t));
    const th = Math.max(...L) - 36, on = L.map(v => v > th), a = Math.max(lo, lo + on.indexOf(true) * 0.01 - 0.03), z = Math.min(hi, lo + (on.lastIndexOf(true) + 1) * 0.01 + 0.12);
    const i0 = Math.round(a * SR), n = Math.round((z - a) * SR), out = new Float32Array(n); let sq = 0, m = 0, peak = 0;
    for (let i = 0; i < n; i++) { const v = (x[i0 + i] ?? 0) / 32768 * Math.min(1, i / (SR * .008), (n - i) / (SR * .04)); out[i] = v; if (Math.abs(v) > .02) { sq += v * v; m++; } peak = Math.max(peak, Math.abs(v)); }
    const g = Math.min(0.126 / Math.sqrt(sq / Math.max(1, m)), 0.84 / peak); // speech RMS about -18 dBFS, peaks under -1.5 dBFS
    const pcm = Int16Array.from(out, v => Math.round(v * g * 32767));
    const f = path.join(app, 'voice', lang, ids[k] + '.mp3');
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', `${SR}`, '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', f], { input: Buffer.from(pcm.buffer) });
    if (r.status) throw new Error('ffmpeg: ' + r.stderr);
    console.log(`${lang}/${ids[k]}.mp3  ${(z - a).toFixed(2)} s  gain ${g.toFixed(2)}  "${LINES[ids[k]][lang].slice(0, 40)}"`);
  });
}
console.log('characters in all takes:', spent);
