"use client";
import { useEffect, useRef, useState } from "react";
import { copy, type Lang } from "@/lib/i18n";
import SpriteWalker from "@/components/SpriteWalker";
import { isHold, SCENES, ss } from "@/lib/scene/timeline";
import SoundToggle from "@/components/SoundToggle";
import { sound } from "@/lib/sound";
import Sections from "@/components/Sections";
import type { SiteContent } from "@/lib/content";
import FilmSwiper from "@/components/FilmSwiper";

export default function Experience({ content }: { content: SiteContent }) {
  const [lang, setLang] = useState<Lang>("en");
  const [ready, setReady] = useState(false);
  const story = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), hint = useRef<HTMLDivElement>(null), cue = useRef<HTMLDivElement>(null), caps = useRef<(HTMLDivElement | null)[]>([]);
  const langRef = useRef(lang); langRef.current = lang;
  const t = copy[lang];

  useEffect(() => { try { if (localStorage.getItem("heba-lang") === "ar") setLang("ar"); } catch {} }, []);
  useEffect(() => {
    const el = document.documentElement; el.lang = lang; el.dir = lang === "ar" ? "rtl" : "ltr"; document.title = t.title;
  }, [lang, t.title]);

  useEffect(() => {
    let width = 0, stop: undefined | (() => void), dead = false, raf = 0;
    const size = () => { if (innerWidth === width || !story.current) return; width = innerWidth; story.current.style.height = `${Math.round(innerHeight * 14)}px`; };
    size(); addEventListener("resize", size, { passive: true });
    const progress = () => { const s = story.current; if (!s) return 0; const total = s.offsetHeight - (canvas.current?.clientHeight ?? innerHeight); return Math.min(1, Math.max(0, (scrollY - s.offsetTop) / Math.max(1, total))); };
    let scene = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick); const p = progress();
      caps.current.forEach((cap, n) => {
        if (!cap) return; const [a, b] = SCENES[n], o = ss(a, a + .02, p) * (1 - ss(b, b + .015, p)); cap.style.display = o > .005 ? "grid" : "none"; cap.style.visibility = "visible"; if (o <= .005) return; if (o > .9 && n !== scene) { scene = n; sound.scene(n); }
        cap.style.opacity = String(o); cap.style.transform = `translate3d(0,${(1 - o) * 14}px,0)`;
      });
      if (cue.current) cue.current.style.opacity = String(1 - ss(.002, .012, p));
      if (hint.current) hint.current.style.opacity = isHold(p) ? "1" : "0";
    };
    tick();
    import("@/lib/scene").then(({ createStage }) => { if (dead || !canvas.current) return; return createStage(canvas.current, progress, () => (langRef.current === "ar" ? 1 : -1), () => setReady(true)); })
      .then((s) => { if (s) stop = s; }).catch((e) => { console.error(e); setReady(true); });
    return () => { dead = true; cancelAnimationFrame(raf); removeEventListener("resize", size); stop?.(); };
  }, []);

  return (
    <>
      {!ready && <div className="load">{t.loading}</div>}
      <header className="bar">
        <a className="brand" href="#story">{t.brand}</a>
        <nav aria-label={t.brand}>
          <a href="#works">{t.nav.works}</a><a href="#about">{t.nav.about}</a><a href="#contact">{t.nav.contact}</a>
          <SoundToggle on={t.soundOn} off={t.soundOff} />
          <button className="lang" type="button" onClick={() => { const next = lang === "ar" ? "en" : "ar"; setLang(next); try { localStorage.setItem("heba-lang", next); } catch {} }}>{t.switch}</button>
        </nav>
      </header>
      <main>
        <section id="story" ref={story} className="story">
          <div className="stage">
            <canvas ref={canvas} aria-hidden="true" />
            <div className={ready ? "lights on" : "lights"} aria-hidden="true" />
            {/* The story is edited in the dashboard; it has one caption per stage of the animation. */}
            {content[lang].story.slice(0, SCENES.length).map((s, i) => {
              const H = (i === 0 ? "h1" : "h2") as "h1";
              return (
                <div key={i} className={i === 0 ? "cap hero" : "cap"} ref={(el) => { caps.current[i] = el; }}>
                  <span className="k">{s.kicker}</span>
                  <H>{s.lines.map((l) => <b key={l}>{l}</b>)}</H>
                  <p className="d">{s.text}</p>
                </div>
              );
            })}
            <div className="cue" ref={cue} aria-hidden="true"><span>{t.scroll}</span><i /></div>
            <div className="drag" ref={hint} aria-hidden="true">{t.drag}</div>
          </div>
        </section>
        
        {content[lang].films.length > 0 && <FilmSwiper films={content[lang].films} label={t.filmsLabel} prev={t.prev} next={t.next} />}
        <Sections lang={lang} content={content[lang]} />
      </main>
      <SpriteWalker />
    </>
  );
}
