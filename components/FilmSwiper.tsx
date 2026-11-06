"use client";
import { useEffect, useRef, useState } from "react";
import type { Film } from "@/lib/i18n";

/* Native horizontal swipe with snapping, plus arrows and dots for the mouse. Only the slide in view plays. */
export default function FilmSwiper({ films, label, prev, next }: { films: readonly Film[]; label: string; prev: string; next: string }) {
  const track = useRef<HTMLDivElement>(null), videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = track.current; if (!t) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const i = videos.current.indexOf(e.target.querySelector("video")); const v = videos.current[i]; if (!v) return;
        if (e.isIntersecting) { setActive(i); v.play().catch(() => {}); } else v.pause();
      });
    }, { root: null, threshold: .6 });
    t.querySelectorAll(".film-slide").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  const go = (i: number) => { const s = track.current?.children[i] as HTMLElement | undefined; s?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); };
  return (
    <section className="film" aria-label={label}>
      <div className="film-track" ref={track}>
        {films.map((f, i) => (
          <article className="film-slide" key={f.src}>
            <video ref={(el) => { videos.current[i] = el; }} src={f.src} poster={f.poster} muted loop playsInline preload="metadata" aria-label={f.title} />
            <div className="film-text">
              <span className="k">{f.kicker}</span>
              <h2>{f.title}</h2>
              <p>{f.text}</p>
              <small>{f.note}</small>
            </div>
          </article>
        ))}
      </div>
      <div className="film-nav">
        <button type="button" aria-label={prev} disabled={active === 0} onClick={() => go(active - 1)}>‹</button>
        {films.map((f, i) => <button type="button" key={f.src} className={i === active ? "dot on" : "dot"} aria-label={f.title} onClick={() => go(i)} />)}
        <button type="button" aria-label={next} disabled={active === films.length - 1} onClick={() => go(active + 1)}>›</button>
      </div>
    </section>
  );
}
