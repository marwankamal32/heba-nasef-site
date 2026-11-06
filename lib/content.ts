import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createReader } from "@keystatic/core/reader";
import sharp from "sharp";
import config from "../keystatic.config";
import type { Film, Lang, Project } from "./i18n";

const reader = createReader(process.cwd(), config);
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
/** The light copy made by scripts/optimize-images.mjs, or the original until it exists. */
const optimised = (src: string) => (src && existsSync(join(process.cwd(), "public", `${src}.opt.webp`)) ? `${src}.opt.webp` : src);
const paragraphs = (s: string) => s.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);

export type Scene = { kicker: string; lines: string[]; text: string };
export type Figure = { name: string; glow: string; frames: { src: string; flip: boolean }[] };
export type Exhibition = { title: string; kind: "exhibition" | "award" | "workshop" | "other"; year: string; place: string; link: string };
export type SiteContent = Record<Lang, {
  story: Scene[]; films: Film[]; projects: Project[]; figures: Figure[]; exhibitions: Exhibition[];
  about: { photo: string; text: string[]; materials: string; techniques: string; cv: string };
  contact: { title: string; text: string; email: string; instagram: string };
}>;

export async function getContent(): Promise<SiteContent> {
  const [entries, order, about, contact, story, films, toys, shows] = await Promise.all([
    reader.collections.projects.all(), reader.singletons.order.read(), reader.singletons.about.read(), reader.singletons.contact.read(),
    reader.singletons.story.read(), reader.singletons.films.read(), reader.singletons.toys.read(), reader.collections.exhibitions.all(),
  ]);
  // Newest first; entries without a year go last.
  const exhibitions = shows.map((e) => e.entry).sort((a, b) => (parseInt(b.year) || 0) - (parseInt(a.year) || 0));
  // The order Heba dragged in the dashboard. Projects not in that list yet (new ones) go to the end.
  const rank = new Map((order?.projects ?? []).map((slug, i) => [slug, i] as const));
  const at = (slug: string) => rank.get(slug) ?? 1e6;
  const list = entries.filter((e) => !e.entry.hidden).sort((a, b) => at(a.slug) - at(b.slug)).map((e) => e.entry);
  // Width / height of every photo, so frames take the shape of the photos Heba uploads instead of cropping them.
  const ratio = new Map<string, number>();
  await Promise.all(list.flatMap((p) => p.images).map(async (m) => {
    if (!m.image || ratio.has(m.image)) return;
    try { const { width = 1, height = 1, orientation = 1 } = await sharp(join(process.cwd(), "public", m.image)).metadata(); ratio.set(m.image, orientation >= 5 ? height / width : width / height); } catch { ratio.set(m.image, 1); }
  }));
  const build = (lang: Lang): SiteContent[Lang] => {
    let n = 0;
    return {
      story: (story?.scenes ?? []).map((sc) => ({ kicker: sc.kicker[lang], lines: sc.lines[lang].split("\n").map((l) => l.trim()).filter(Boolean), text: sc.text[lang] })),
      films: (films?.items ?? []).filter((f) => f.video).map((f) => ({ src: f.video!, poster: f.poster ? optimised(f.poster) : "", kicker: f.kicker[lang], title: f.title[lang], text: f.text[lang], note: f.note[lang] })),
      figures: (toys?.figures ?? []).map((f) => ({ name: f.name[lang], glow: f.glow || "#d9892e", frames: f.angles.filter((a) => a.image).map((a) => ({ src: optimised(a.image!), flip: a.mirror })) })).filter((f) => f.frames.length),
      exhibitions: exhibitions.map((e) => ({ title: lang === "ar" ? e.titleAr || e.title : e.title, kind: e.kind, year: e.year, place: e.place[lang], link: e.link ?? "" })),
      projects: list.map((p) => {
        if (p.kind === "works") n++;
        const num = lang === "ar" ? `المشروع ${String(n).replace(/\d/g, (d) => AR_DIGITS[+d])}` : `Project ${n}`;
        return {
          n: p.kind === "toys" ? (lang === "ar" ? "تجارب" : "Experiments") : num,
          title: lang === "ar" ? p.titleAr || p.title : p.title,
          material: p.material[lang],
          text: paragraphs(p.text[lang]),
          kind: p.kind,
          compareKind: p.compareKind,
          images: p.images.filter((m) => m.image).map((m) => ({ src: optimised(m.image!), alt: [lang === "ar" ? p.titleAr || p.title : p.title, m.caption[lang]].filter(Boolean).join(" — "), caption: m.caption[lang], role: m.role, ratio: ratio.get(m.image!) ?? 1 })),
        };
      }),
      about: { photo: optimised(about?.photo ?? ""), text: paragraphs(about?.text[lang] ?? ""), materials: about?.materials[lang] ?? "", techniques: about?.techniques[lang] ?? "", cv: about?.cv ?? "" },
      contact: { title: contact?.title[lang] ?? "", text: contact?.text[lang] ?? "", email: contact?.email ?? "", instagram: contact?.instagram ?? "" },
    };
  };
  return { ar: build("ar"), en: build("en") };
}
