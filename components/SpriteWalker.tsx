"use client";
import { useEffect, useRef } from "react";
import { sound } from "@/lib/sound";

/* Frames live in /public/sprites/heba as walk_1.webp … walk_5.webp, drawn walking towards the right. */
const WALK_FRAMES = 5;
const WALK_MS = 115; // time per walk frame while she is moving
const SPEAK_AFTER_MS = 1200; // she speaks once the visitor has stopped for a moment
/*
 * Poses for when she stops, as frames named {name}_1.webp, {name}_2.webp … in /public/sprites/heba.
 * The first `intro` frames play once (raising the arm), then the rest loop back and forth.
 */
const POSES = {
  wave: { frames: 6, intro: 2, fps: 3.4 },
  point: { frames: 5, intro: 2, fps: 1.6 }, // timing comes from POINT_INTRO and POINT_HOLD below
  sculpt: { frames: 6, intro: 0, fps: 4.5 },
} as const;
/*
 * Pointing is a held pose rather than a loop: the arm comes up quickly, then she holds it and slowly turns
 * her head between the artwork and the visitor. Frames are 0-based, with how long each one stays.
 */
const POINT_INTRO: [number, number][] = [[1, 90]]; // straight from walking to the half-raised arm, then up
const POINT_HOLD: [number, number][] = [[2, 2200], [3, 1600]];
const SLOW_FADE_MS = 420;
type Pose = keyof typeof POSES;
type Zone = "story" | "works" | "toys" | "about" | "contact";
const ZONE_POSE: Partial<Record<Zone, Pose>> = { works: "point", toys: "sculpt", about: "point", contact: "wave" };

const LINES: Record<"en" | "ar", Record<Zone, string>> = {
  en: { story: "Scroll with me, I'll show you the studio.", works: "Drag the photos. They move.", toys: "My first digital ones.", about: "That's me, life size.", contact: "Write to me. I answer every message." },
  ar: { story: "انزل معي، سأريك المرسم.", works: "اسحب الصور، إنها تتحرك.", toys: "هذه أولى تجاربي الرقمية.", about: "هذه أنا، بالحجم الطبيعي.", contact: "راسلني، أرد على كل رسالة." },
};

/*
 * The same character as Marwan's portfolio: flat frames that walk along the bottom
 * of the page and turn round when you scroll back. When the scroll stops she takes a pose for
 * that part of the page, breathes, and says one short line.
 */
export default function SpriteWalker() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current; if (!el) return;
    const first = el.querySelector<HTMLImageElement>("img")!; // the standing pose
    const body = el.querySelector<HTMLElement>(".walker-body")!;
    const bubble = el.querySelector<HTMLElement>(".walker-say")!;
    const lang = () => (document.documentElement.lang === "ar" ? "ar" : "en");

    const frames: HTMLImageElement[] = []; let ready = 0, shown: HTMLImageElement = first;
    const add = (src: string) => { const im = document.createElement("img"); im.alt = ""; im.src = src; im.decoding = "async"; body.appendChild(im); return im; };
    for (let i = 1; i <= WALK_FRAMES; i++) { const im = add(`/sprites/heba/walk_${i}.webp`); im.addEventListener("load", () => { ready++; }, { once: true }); frames.push(im); }
    const poses = new Map<Pose, HTMLImageElement[]>();
    const pose = (name: Pose) => {
      if (!poses.has(name)) poses.set(name, Array.from({ length: POSES[name].frames }, (_, i) => add(`/sprites/heba/${name}_${i + 1}.webp`)));
      return poses.get(name)!;
    };
    /*
     * Walking swaps frames instantly, in step with the scroll. Standing still, each new frame fades in over
     * the last one, which stays fully drawn underneath until the fade ends, so the pose moves smoothly
     * instead of jumping, and never turns see-through halfway.
     */
    let fadeTimer = 0;
    const show = (im: HTMLImageElement, fade = false, fadeMs = 240) => {
      if (im === shown) return;
      clearTimeout(fadeTimer);
      body.querySelectorAll("img.prev").forEach((x) => x.classList.remove("prev"));
      shown.classList.remove("on", "fade");
      if (fade) { shown.classList.add("prev"); const old = shown; fadeTimer = window.setTimeout(() => old.classList.remove("prev"), fadeMs + 30); }
      im.style.animationDuration = `${fadeMs}ms`;
      im.classList.toggle("fade", fade); im.classList.add("on"); shown = im;
    };
    // Load the poses shortly after the page settles, so they are ready the first time she stops.
    const preload = window.setTimeout(() => (Object.keys(POSES) as Pose[]).forEach((n) => pose(n)?.forEach((im) => im.decode().catch(() => {}))), 1500);

    // The fade-out lives in CSS, so the bubble always goes away by itself.
    const say = (line: string) => { bubble.textContent = line; bubble.classList.remove("on"); void bubble.offsetWidth; bubble.classList.add("on"); };
    const zones: [Zone, string][] = [["contact", "#contact"], ["about", "#about"], ["toys", ".toys"], ["works", "#works"], ["story", "#story"]];
    const zoneNow = (): Zone | null => {
      for (const [z, sel] of zones) {
        const node = document.querySelector(sel); if (!node) continue;
        const r = node.getBoundingClientRect(); if (r.top < innerHeight * .6 && r.bottom > innerHeight * .4) return z;
      }
      return null;
    };

    // Which frame of a pose to show, given how long she has been standing still.
    const frameAt = (name: Pose, ms: number) => {
      if (name === "point") {
        for (const [f, d] of POINT_INTRO) { if (ms < d) return f; ms -= d; }
        const cycle = POINT_HOLD.reduce((t, [, d]) => t + d, 0); ms %= cycle;
        for (const [f, d] of POINT_HOLD) { if (ms < d) return f; ms -= d; }
      }
      const { frames, intro, fps } = POSES[name], n = Math.floor((ms / 1000) * fps);
      if (n < intro) return n;
      const loop = frames - intro; if (loop <= 1) return frames - 1;
      const k = (n - intro) % (2 * loop - 2); // back and forth, so the loop never jumps
      return intro + (k < loop ? k : 2 * loop - 2 - k);
    };

    /*
     * One animation loop drives everything. Her position glides towards where the scroll says she should be,
     * instead of jumping with every notch of the mouse wheel, and her legs step at a steady pace for as long as
     * she is moving, so a slow scroll still looks like walking. She only stops once she has caught up.
     */
    let lastY = scrollY, lastMove = -1e9, x: number | null = null, walkingSince = 0, lastStep = -1, restedAt = 0, raf = 0;
    let zone: Zone | null = null, dirty = true, quietUntil = 0;
    const spoken = new Set<Zone>();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const y = scrollY, delta = y - lastY; lastY = y;
      const rtl = document.documentElement.dir === "rtl";
      if (delta !== 0) {
        lastMove = now; dirty = true; el.classList.remove("resting"); bubble.classList.remove("on");
        // The art faces right: flip when she is heading left.
        el.classList.toggle("flipped", rtl ? delta > 0 : delta < 0);
      }
      const progress = Math.min(1, Math.max(0, y / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
      const range = innerWidth - el.offsetWidth, target = rtl ? range * (1 - progress) : range * progress;
      x = x === null ? target : x + (target - x) * 0.14;
      el.style.setProperty("--x", `${Math.round(x)}px`);
      // The bubble opens towards the side with more room, and narrows to fit, so it never runs off a phone screen.
      const w = el.offsetWidth, roomRight = innerWidth - (x + w * .62) - 8, roomLeft = x + w * .38 - 8;
      el.classList.toggle("say-left", roomLeft > roomRight);
      bubble.style.maxWidth = `${Math.round(Math.max(130, Math.min(240, Math.max(roomLeft, roomRight))))}px`;

      const moving = now - lastMove < 320 || Math.abs(target - x) > 2;
      if (moving) {
        if (!walkingSince) walkingSince = now;
        const n = Math.floor((now - walkingSince) / WALK_MS);
        if (ready === WALK_FRAMES) show(frames[n % WALK_FRAMES]);
        if (n !== lastStep && n % 3 === 0) sound.step();
        lastStep = n;
        return;
      }
      walkingSince = 0;
      // Measure the page once per stop, not on every frame.
      if (dirty) {
        dirty = false; zone = zoneNow(); restedAt = now; el.classList.add("resting");
        // She points with her right hand, towards the left of the screen; on the left half she turns to point inward.
        el.classList.toggle("flipped", (zone === "works" || zone === "about") && x + el.offsetWidth / 2 < innerWidth / 2);
      }
      const name = zone ? ZONE_POSE[zone] : undefined, set = name ? pose(name) : null;
      if (name && set?.every((im) => im.complete && im.naturalWidth)) {
        const f = frameAt(name, now - restedAt);
        // The arm snaps up quickly; the head turns of the held point fade slowly, so they read as a glance.
        const t = now - restedAt;
        show(set[f], true, name !== "point" ? 240 : t < 400 ? 80 : SLOW_FADE_MS);
      }
      else show(first, true);
      if (zone && !spoken.has(zone) && now > quietUntil && now - lastMove > SPEAK_AFTER_MS) { spoken.add(zone); say(LINES[lang()][zone]); quietUntil = now + 2600; }
    };
    raf = requestAnimationFrame(tick);
    const onScroll = () => { dirty = true; };

    addEventListener("resize", onScroll);
    const dirWatch = new MutationObserver(() => { spoken.clear(); onScroll(); }); dirWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => {
      cancelAnimationFrame(raf); clearTimeout(preload); clearTimeout(fadeTimer); dirWatch.disconnect();
      removeEventListener("resize", onScroll);
      el.querySelectorAll("img").forEach((im) => { if (im !== first) im.remove(); });
    };
  }, []);
  return (
    <div ref={root} className="sprite-walker resting" aria-hidden="true">
      <div className="walker-body"><img className="on" src="/sprites/heba/stand.webp" alt="" /></div>
      <p className="walker-say" />
    </div>
  );
}
