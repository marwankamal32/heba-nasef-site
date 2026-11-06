"use client";
import { useEffect, useRef } from "react";
import { sound } from "@/lib/sound";

/* Frames live in /public/sprites/heba as walk_1.webp … walk_5.webp, drawn walking towards the right. */
const WALK_FRAMES = 5;
const STEP_PX = 44; // scrolled pixels per walk frame

/*
 * The same character as Marwan's portfolio: flat frames tied to the scroll, walking along the bottom
 * of the page and turning round when you scroll back. When the scroll stops she stands facing you.
 */
export default function SpriteWalker() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current; if (!el) return;
    const first = el.querySelector<HTMLImageElement>("img")!; // the standing pose
    const frames: HTMLImageElement[] = []; let ready = 0, shown: HTMLImageElement = first;
    for (let i = 1; i <= WALK_FRAMES; i++) {
      const im = document.createElement("img"); im.alt = ""; im.addEventListener("load", () => { ready++; }, { once: true }); im.src = `/sprites/heba/walk_${i}.webp`; el.appendChild(im); frames.push(im);
    }
    const show = (im: HTMLImageElement) => { if (im === shown) return; shown.classList.remove("on"); im.classList.add("on"); shown = im; };
    let stepped = 0, lastY = scrollY, walked = 0, lastMove = 0, queued = false, stop = false;
    const update = () => {
      queued = false; const y = scrollY, delta = y - lastY; lastY = y;
      const progress = Math.min(1, Math.max(0, y / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
      const rtl = document.documentElement.dir === "rtl", range = innerWidth - el.offsetWidth, x = rtl ? range * (1 - progress) : range * progress;
      el.style.setProperty("--x", `${x}px`);
      if (delta !== 0) {
        lastMove = performance.now(); walked += Math.abs(delta);
        // The art faces right: flip when she is heading left.
        el.classList.toggle("flipped", rtl ? delta > 0 : delta < 0);
        const step = Math.floor(walked / STEP_PX);
        if (ready === WALK_FRAMES) show(frames[step % WALK_FRAMES]);
        if (step !== stepped && step % 3 === 0) sound.step(); stepped = step;
      }
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    const rest = setInterval(() => { if (!stop && performance.now() - lastMove > 200) { show(first); el.classList.remove("flipped"); } }, 80);
    update(); addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
    const dirWatch = new MutationObserver(onScroll); dirWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => { stop = true; clearInterval(rest); dirWatch.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, []);
  return <div ref={root} className="sprite-walker" aria-hidden="true"><img className="on" src="/sprites/heba/stand.webp" alt="" /></div>;
}
