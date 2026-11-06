"use client";
import { useEffect, useRef } from "react";
import { sound } from "@/lib/sound";

/* Frames live in /public/sprites/heba as walk_1.webp … walk_5.webp, drawn walking towards the right. */
const WALK_FRAMES = 5;
const STEP_PX = 44; // scrolled pixels per walk frame
const SPEAK_AFTER_MS = 1200; // she speaks once the visitor has stopped for a moment
/*
 * Poses for when she stops, as frames named {name}_1.webp, {name}_2.webp … in /public/sprites/heba.
 * The first `intro` frames play once (raising the arm), then the rest loop back and forth.
 */
const POSES = {
  wave: { frames: 6, intro: 2, fps: 5 },
  point: { frames: 5, intro: 2, fps: 1.6 },
  sculpt: { frames: 6, intro: 0, fps: 2.5 },
} as const;
type Pose = keyof typeof POSES;
type Zone = "story" | "works" | "toys" | "about" | "contact";
const ZONE_POSE: Partial<Record<Zone, Pose>> = { works: "point", toys: "sculpt", contact: "wave" };

const LINES: Record<"en" | "ar", Record<Zone, string>> = {
  en: { story: "Scroll with me, I'll show you the studio.", works: "Drag the photos. They move.", toys: "My first digital ones.", about: "That's me, life size.", contact: "Write to me. I answer every message." },
  ar: { story: "انزل معي، سأريك المرسم.", works: "اسحب الصور، إنها تتحرك.", toys: "هذه أولى تجاربي الرقمية.", about: "هذه أنا، بالحجم الطبيعي.", contact: "راسلني، أرد على كل رسالة." },
};

/*
 * The same character as Marwan's portfolio: flat frames tied to the scroll, walking along the bottom
 * of the page and turning round when you scroll back. When the scroll stops she breathes, says one short
 * line about the part of the page she is on.
 */
export default function SpriteWalker() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current; if (!el) return;
    const first = el.querySelector<HTMLImageElement>("img")!; // the standing pose
    const bubble = el.querySelector<HTMLElement>(".walker-say")!;
    const lang = () => (document.documentElement.lang === "ar" ? "ar" : "en");

    const frames: HTMLImageElement[] = []; let ready = 0, shown: HTMLImageElement = first;
    const add = (src: string) => { const im = document.createElement("img"); im.alt = ""; im.src = src; el.insertBefore(im, bubble); return im; };
    for (let i = 1; i <= WALK_FRAMES; i++) { const im = add(`/sprites/heba/walk_${i}.webp`); im.addEventListener("load", () => { ready++; }, { once: true }); frames.push(im); }
    const poses = new Map<Pose, HTMLImageElement[]>();
    const pose = (name: Pose) => {
      if (!poses.has(name)) poses.set(name, Array.from({ length: POSES[name].frames }, (_, i) => add(`/sprites/heba/${name}_${i + 1}.webp`)));
      return poses.get(name)!;
    };
    const show = (im: HTMLImageElement) => { if (im === shown) return; shown.classList.remove("on"); im.classList.add("on"); shown = im; };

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

    let stepped = 0, lastY = scrollY, walked = 0, lastMove = performance.now(), queued = false, stop = false, zone: Zone | null = null, dirty = true, quietUntil = 0;
    const spoken = new Set<Zone>();
    const update = () => {
      queued = false; const y = scrollY, delta = y - lastY; lastY = y;
      const progress = Math.min(1, Math.max(0, y / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
      const rtl = document.documentElement.dir === "rtl", range = innerWidth - el.offsetWidth, x = rtl ? range * (1 - progress) : range * progress;
      el.style.setProperty("--x", `${Math.round(x)}px`);
      el.classList.toggle("say-left", x > innerWidth / 2);
      if (delta !== 0) {
        lastMove = performance.now(); walked += Math.abs(delta); dirty = true;
        el.classList.remove("resting"); bubble.classList.remove("on");
        // The art faces right: flip when she is heading left.
        el.classList.toggle("flipped", rtl ? delta > 0 : delta < 0);
        const step = Math.floor(walked / STEP_PX);
        if (ready === WALK_FRAMES) show(frames[step % WALK_FRAMES]);
        if (step !== stepped && step % 3 === 0) sound.step(); stepped = step;
      }
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };

    // Which frame of a pose to show, given how long she has been standing still.
    const frameAt = (name: Pose, ms: number) => {
      const { frames, intro, fps } = POSES[name], n = Math.floor((ms / 1000) * fps);
      if (n < intro) return n;
      const loop = frames - intro; if (loop <= 1) return frames - 1;
      const k = (n - intro) % (2 * loop - 2); // back and forth, so the loop never jumps
      return intro + (k < loop ? k : 2 * loop - 2 - k);
    };
    let restedAt = 0;
    const rest = setInterval(() => {
      const now = performance.now();
      if (stop || document.hidden || now - lastMove < 200) return;
      // Measure the page once per stop, not on every tick.
      if (dirty) {
        dirty = false; zone = zoneNow(); restedAt = now; el.classList.add("resting");
        // She points with her right hand, towards the left of the screen; on the left half she turns to point inward.
        const box = el.getBoundingClientRect();
        el.classList.toggle("flipped", zone === "works" && box.left + box.width / 2 < innerWidth / 2);
      }
      const name = zone ? ZONE_POSE[zone] : undefined, set = name ? pose(name) : null;
      if (name && set?.every((im) => im.complete && im.naturalWidth)) show(set[frameAt(name, now - restedAt)]);
      else show(first);
      if (zone && !spoken.has(zone) && now > quietUntil && now - lastMove > SPEAK_AFTER_MS) { spoken.add(zone); say(LINES[lang()][zone]); quietUntil = now + 2600; }
    }, 80);

    update(); addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
    const dirWatch = new MutationObserver(() => { spoken.clear(); onScroll(); }); dirWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => {
      stop = true; clearInterval(rest); dirWatch.disconnect();
      removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll);
      el.querySelectorAll("img").forEach((im) => { if (im !== first) im.remove(); });
    };
  }, []);
  return (
    <div ref={root} className="sprite-walker resting" aria-hidden="true">
      <img className="on" src="/sprites/heba/stand.webp" alt="" />
      <p className="walker-say" />
    </div>
  );
}
