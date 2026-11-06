"use client";
import { useState } from "react";
import { copy, type Lang, type Project } from "@/lib/i18n";
import type { SiteContent } from "@/lib/content";
import { Lightbox, ProjectWall } from "@/components/Gallery";
import DigitalShelf from "@/components/DigitalShelf";

export default function Sections({ lang, content }: { lang: Lang; content: SiteContent[Lang] }) {
  const t = copy[lang], [box, setBox] = useState<{ p: Project; i: number } | null>(null);
  return (
    <>
      <section id="works" className="room"><div className="wrap">
        <h2 className="room-title">{t.worksTitle}</h2>
        {content.projects.map((p, i) => p.kind === "toys" ? <DigitalShelf key={p.title} p={p} lang={lang} figures={content.figures} /> : <ProjectWall key={p.title} p={p} index={i} lang={lang} onOpen={(pr, n) => setBox({ p: pr, i: n })} />)}
      </div></section>
      <section id="about" className="room"><div className="wrap about">
        {content.about.photo && <img loading="lazy" src={content.about.photo} alt={t.about.alt} />}
        <div>
          <h2 className="room-title">{t.about.title}</h2>
          {content.about.text.map((x) => <p key={x}>{x}</p>)}
          <dl>
            <div><dt>{t.about.materialsT}</dt><dd>{content.about.materials}</dd></div>
            <div><dt>{t.about.techT}</dt><dd>{content.about.techniques}</dd></div>
          </dl>
          {content.about.cv && <a className="cv" href={content.about.cv} download target="_blank" rel="noreferrer">{t.about.cv} ↓</a>}
        </div>
      </div></section>
      {content.exhibitions.length > 0 && (
        <section id="exhibitions" className="room"><div className="wrap">
          <h2 className="room-title">{t.shows.title}</h2>
          <ol className="shows">
            {content.exhibitions.map((e) => (
              <li key={e.title + e.year}>
                <span className="year" dir="ltr">{e.year}</span>
                <div>
                  <h3>{e.link ? <a href={e.link} target="_blank" rel="noreferrer">{e.title}</a> : e.title}</h3>
                  <p>{[t.shows.kinds[e.kind], e.place].filter(Boolean).join(" · ")}</p>
                </div>
              </li>
            ))}
          </ol>
        </div></section>
      )}
      <section id="contact" className="room"><div className="wrap">
        <h2 className="contact-title">{content.contact.title}</h2>
        <p>{content.contact.text}</p>
        <div className="links">
          {content.contact.email && <a href={`mailto:${content.contact.email}`} dir="ltr">{content.contact.email}</a>}
          {content.contact.instagram && <a href={`https://www.instagram.com/${content.contact.instagram.replace(/^@/, "")}`} target="_blank" rel="noreferrer" dir="ltr">@{content.contact.instagram.replace(/^@/, "")}</a>}
        </div>
      </div></section>
      {box && <Lightbox project={box.p} start={box.i} lang={lang} onClose={() => setBox(null)} />}
    </>
  );
}
