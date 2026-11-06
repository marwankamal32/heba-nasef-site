"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { Lang, Project } from "@/lib/i18n";
import { sound } from "@/lib/sound";

const HINTS = {
  ar: { next: "اضغط على الصورة للتالية", drag: "اسحب: من الخام للعمل النهائي", photo: "اسحب: من الصورة للمنحوتة", zoom: "اضغط للتكبير", open: "تكبير", close: "إغلاق", prev: "السابق", nextBtn: "التالي" },
  en: { next: "Tap the image for the next one", drag: "Drag: from raw material to final work", photo: "Drag: from the photograph to the sculpture", zoom: "Tap to enlarge", open: "Enlarge", close: "Close", prev: "Previous", nextBtn: "Next" },
};
type Hints = (typeof HINTS)["ar"];
type Img = Project["images"][number];

function Compare({ before, after, onSeen, hint, fit }: { before: Img; after: Img; onSeen: boolean; hint: string; fit?: boolean }) {
  const [pos, setPos] = useState(100), played = useRef(false);
  // The first time it is seen the wipe demonstrates itself, so people know it can be dragged.
  useEffect(() => {
    if (!onSeen || played.current || matchMedia("(prefers-reduced-motion:reduce)").matches) { if (onSeen) setPos((p) => (p === 100 ? 50 : p)); return; }
    played.current = true; const start = performance.now(); let raf = 0;
    const step = (t: number) => { const k = Math.min(1, (t - start) / 1900), e = k * k * (3 - 2 * k); setPos(100 - 82 * Math.sin(e * Math.PI * .5) ** 2 + (e > .6 ? (e - .6) / .4 * 32 : 0)); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [onSeen]);
  // The frame takes the shape of the final work. A photo with a very different shape is shown whole on a plain
  // background instead of being cropped, so nothing important is cut off and nothing shows through behind it.
  const frame = Math.min(4 / 3, Math.max(3 / 4, after.ratio));
  const whole = (im: Img) => (fit || Math.abs(Math.log(im.ratio / frame)) > 0.22 ? " whole" : "");
  return (
    <div className={fit ? "compare fit" : "compare"} dir="ltr" style={{ "--pos": `${pos}%`, aspectRatio: String(frame) } as CSSProperties}>
      <img className={whole(after).trim()} src={after.src} alt={after.alt} loading="lazy" draggable={false} />
      <img className={"before" + whole(before)} src={before.src} alt={before.alt} loading="lazy" draggable={false} />
      <span className="tag-b">{before.caption}</span><span className="tag-a">{after.caption}</span>
      <i className="handle" aria-hidden="true"><b>‹ ›</b></i>
      <input type="range" min={0} max={100} value={pos} aria-label={hint} onChange={(e) => setPos(+e.target.value)} />
    </div>
  );
}

function Cycle({ images, onOpen, hints }: { images: Img[]; onOpen: (i: number) => void; hints: Hints }) {
  const [state, setState] = useState({ i: 0, prev: -1, x: 50, y: 50, key: 0 });
  const go = (i: number, x = 50, y = 50) => { sound.tap(); setState((s) => (i === s.i ? s : { i, prev: s.i, x, y, key: s.key + 1 })); };
  const fit = images.length === 1;
  return (
    <>
      <div className={fit ? "stage-frame fit" : "stage-frame"}>
        <button type="button" className="stage-hit" aria-label={fit ? hints.open : hints.nextBtn} onClick={(e) => {
          if (fit) return onOpen(0); const r = e.currentTarget.getBoundingClientRect(); go((state.i + 1) % images.length, e.clientX ? (e.clientX - r.left) / r.width * 100 : 50, e.clientY ? (e.clientY - r.top) / r.height * 100 : 50);
        }}>
          {state.prev >= 0 && <img className="under" src={images[state.prev].src} alt="" />}
          <img key={state.key} className={state.key ? "peep" : ""} style={{ "--px": `${state.x}%`, "--py": `${state.y}%` } as CSSProperties} src={images[state.i].src} alt={images[state.i].alt} loading="lazy" />
        </button>
        {!fit && <button type="button" className="expand" aria-label={hints.open} onClick={() => onOpen(state.i)}>⤢</button>}
      </div>
      <p className="stage-cap">{images[state.i].caption}</p>
      {!fit && (
        <div className="thumbs">
          {images.map((im, i) => <button type="button" key={im.src} className={i === state.i ? "on" : ""} aria-label={im.caption} onClick={() => go(i)}><img src={im.src} alt="" loading="lazy" /></button>)}
        </div>
      )}
    </>
  );
}

export function ProjectWall({ p, index, lang, onOpen }: { p: Project; index: number; lang: Lang; onOpen: (p: Project, i: number) => void }) {
  const root = useRef<HTMLElement>(null), [seen, setSeen] = useState(false), hints = HINTS[lang];
  useEffect(() => {
    const el = root.current; if (!el) return; el.classList.add("armed");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); setSeen(true); io.disconnect(); } }, { threshold: .22 }); io.observe(el);
    return () => io.disconnect();
  }, []);
  const before = p.images.find((m) => m.role === "before"), after = p.images.find((m) => m.role === "after");
  const photoPair = p.compareKind === "inspiration";
  const rest = before && after ? p.images.filter((m) => m !== before && m !== after) : p.images;
  return (
    <article className={`wall ${index % 2 ? "flip" : ""}`} ref={root}>
      <header>
        <span className="k">{p.n}</span><h3>{p.title}</h3><span className="material">{p.material}</span>
        {p.text.map((t) => <p key={t}>{t}</p>)}
        <small className="hint">{before && after ? (photoPair ? hints.photo : hints.drag) : p.images.length === 1 ? hints.zoom : hints.next}</small>
      </header>
      <div className="exhibit">
        {before && after ? (
          <>
            <Compare before={before} after={after} onSeen={seen} hint={photoPair ? hints.photo : hints.drag} fit={photoPair} />
            {rest.map((m) => <button type="button" key={m.src} className={m.role === "sketch" ? "strip paper" : "strip"} aria-label={m.caption} onClick={() => onOpen(p, p.images.indexOf(m))}><img src={m.src} alt={m.alt} loading="lazy" /><span>{m.caption}</span></button>)}
          </>
        ) : <Cycle images={rest} onOpen={(i) => onOpen(p, i)} hints={hints} />}
      </div>
    </article>
  );
}

export function Lightbox({ project, start, lang, onClose }: { project: Project; start: number; lang: Lang; onClose: () => void }) {
  const [i, setI] = useState(start), n = project.images.length, hints = HINTS[lang], close = useRef<HTMLButtonElement>(null), m = project.images[i];
  const step = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);
  useEffect(() => {
    close.current?.focus(); const rtl = lang === "ar", prevO = document.body.style.overflow; document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") step(rtl ? -1 : 1); if (e.key === "ArrowLeft") step(rtl ? 1 : -1); };
    addEventListener("keydown", key); return () => { removeEventListener("keydown", key); document.body.style.overflow = prevO; };
  }, [lang, onClose, step]);
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={project.title} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" className="lb-close" ref={close} onClick={onClose}>{hints.close} ✕</button>
      <figure><img key={m.src} src={m.src} alt={m.alt} /><figcaption>{project.title} · {m.caption}</figcaption></figure>
      {n > 1 && <div className="lb-nav"><button type="button" aria-label={hints.prev} onClick={() => step(-1)}>‹</button><span dir="ltr">{i + 1} / {n}</span><button type="button" aria-label={hints.nextBtn} onClick={() => step(1)}>›</button></div>}
    </div>
  );
}
