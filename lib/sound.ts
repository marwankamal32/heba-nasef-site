/* Quiet gallery sound made in the browser, with no audio files: a room tone, soft steps, and a low note for each stage. Off until the visitor turns it on. */
const KEY = "heba-sound";
let ctx: AudioContext | null = null, master: GainNode | null = null, room: GainNode | null = null, enabled = false, noise: AudioBuffer | null = null;

function setup() {
  if (ctx || typeof window === "undefined") return;
  ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate); const d = noise.getChannelData(0); let last = 0;
  for (let i = 0; i < d.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; } // brown noise: the air of a large room
  const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
  room = ctx.createGain(); room.gain.value = 0; src.connect(lp).connect(room).connect(master); src.start();
}
/* iPhones only start audio from a tap, and may suspend it again later. */
function wake() {
  if (!enabled) return;
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession; if (session) session.type = "playback"; // plays with the ringer switch on silent (iOS 17+)
  setup(); if (ctx && ctx.state !== "running") void ctx.resume();
}
function bell(freq: number, length: number, volume: number) {
  if (!enabled || !ctx || !master || ctx.state !== "running") return; const at = ctx.currentTime;
  [[1, 1], [2.01, .28], [3.4, .08]].forEach(([m, v]) => { const o = ctx!.createOscillator(), g = ctx!.createGain(); o.type = "sine"; o.frequency.value = freq * m; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(volume * v, at + .03); g.gain.exponentialRampToValueAtTime(.0001, at + length / m); o.connect(g).connect(master!); o.start(at); o.stop(at + length); });
}
function thud(cut: number, length: number, volume: number) {
  if (!enabled || !ctx || !master || !noise || ctx.state !== "running") return; const at = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise; f.type = "lowpass"; f.frequency.value = cut; g.gain.setValueAtTime(volume, at); g.gain.exponentialRampToValueAtTime(.0001, at + length); s.connect(f).connect(g).connect(master); s.start(at, Math.random() * 3, length);
}
const fadeRoom = (to: number) => { if (ctx && room) room.gain.linearRampToValueAtTime(to, ctx.currentTime + 1.2); };
/* One low note per scene, rising gently through the story. */
const NOTES = [130.8, 146.8, 164.8, 196, 220, 246.9, 293.7, 329.6];

export const sound = {
  isOn: () => enabled,
  restore() { try { enabled = localStorage.getItem(KEY) === "on"; } catch { enabled = false; } ["pointerup", "touchend", "click", "keydown"].forEach((n) => document.addEventListener(n, () => { wake(); if (enabled) fadeRoom(.16); }, { capture: true, passive: true })); return enabled; },
  set(on: boolean) { enabled = on; try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {} if (on) { wake(); fadeRoom(.16); } else fadeRoom(0); },
  scene: (i: number) => bell(NOTES[i % NOTES.length], 3.2, .07),
  step: () => thud(240, .13, .22),
  tap: () => thud(1200, .05, .1),
};
