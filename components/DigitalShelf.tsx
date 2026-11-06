"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Lang, Project } from "@/lib/i18n";
import { sound } from "@/lib/sound";

/* Each figure is a flipbook of real renders. Dragging sideways steps through the angles, like turning a toy in your hand. */
type Frame = { src: string; flip?: boolean };
const FIGURES: { id: string; glow: string; name: Record<Lang, string>; frames: Frame[] }[] = [
  { id: "rabbit", glow: "#d9892e", name: { ar: "أرنب", en: "Rabbit" }, frames: [
    { src: "rabbit-side", flip: true }, { src: "rabbit-q", flip: true }, { src: "rabbit-front" }, { src: "rabbit-q" }, { src: "rabbit-side" }] },
  { id: "blue", glow: "#3fc2c9", name: { ar: "الأزرق", en: "Blue" }, frames: [
    { src: "blue-q" }, { src: "blue-front" }, { src: "blue-q", flip: true }] },
];
const TEXT = {
  ar: { drag: "اسحب يمين وشمال عشان تلفّها، واضغط عليها", made: "اتعملت على Nomad Sculpt" },
  en: { drag: "Drag sideways to turn them, tap to squish", made: "Made in Nomad Sculpt" },
};

function Toy({ fig, lang, seen, delay }: { fig: (typeof FIGURES)[number]; lang: Lang; seen: boolean; delay: number }) {
  const mid = Math.floor(fig.frames.length / 2);
  const [i, setI] = useState(mid), [squish, setSquish] = useState(0);
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null), touched = useRef(false);
  // Until someone touches it, it turns a little by itself, so it is obvious it can be turned.
  useEffect(() => {
    if (!seen || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const order = [...fig.frames.keys()].concat([...fig.frames.keys()].reverse().slice(1, -1));
    let k = order.indexOf(mid), t: ReturnType<typeof setTimeout>;
    const tick = () => { if (touched.current) return; k = (k + 1) % order.length; setI(order[k]); t = setTimeout(tick, 700); };
    t = setTimeout(tick, 900 + delay); return () => clearTimeout(t);
  }, [seen, fig.frames, mid, delay]);
  const step = Math.max(28, 160 / fig.frames.length);
  return (
    <figure className="toy" style={{ "--glow": fig.glow } as CSSProperties}
      onPointerDown={(e) => { touched.current = true; drag.current = { x: e.clientX, start: i, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => {
        const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 6) d.moved = true;
        const next = Math.max(0, Math.min(fig.frames.length - 1, d.start + Math.round(dx / step)));
        if (next !== i) { setI(next); sound.tap(); }
      }}
      onPointerUp={() => { const d = drag.current; drag.current = null; if (d && !d.moved) { setSquish((s) => s + 1); sound.tap(); } }}
      onPointerCancel={() => { drag.current = null; }}>
      <div className="toy-stage">
        <i className="toy-shadow" aria-hidden="true" />
        <div key={squish} className={squish ? "toy-body squish" : "toy-body"}>
          {fig.frames.map((f, n) => (
            <img key={n} src={`/img/toys/${f.src}.webp`} alt={n === mid ? fig.name[lang] : ""} draggable={false} className={(n === i ? "on" : "") + (f.flip ? " flip" : "")} />
          ))}
        </div>
      </div>
      <figcaption><span>{fig.name[lang]}</span><span className="toy-dots" aria-hidden="true">{fig.frames.map((_, n) => <i key={n} className={n === i ? "on" : ""} />)}</span></figcaption>
    </figure>
  );
}

export default function DigitalShelf({ p, lang }: { p: Project; lang: Lang }) {
  const root = useRef<HTMLElement>(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = root.current; if (!el) return; el.classList.add("armed");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); setSeen(true); io.disconnect(); } }, { threshold: .25 }); io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <article className="wall shelf" ref={root}>
      <header>
        <span className="k">{p.n}</span><h3>{p.title}</h3><span className="material">{TEXT[lang].made}</span>
        {p.text.map((t) => <p key={t}>{t}</p>)}
        <small className="hint">{TEXT[lang].drag}</small>
      </header>
      <div className="toys">{FIGURES.map((f, n) => <Toy key={f.id} fig={f} lang={lang} seen={seen} delay={n * 350} />)}</div>
    </article>
  );
}
