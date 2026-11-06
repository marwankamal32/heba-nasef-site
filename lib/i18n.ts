export type Lang = "ar" | "en";
export type Film = { src: string; poster: string; kicker: string; title: string; text: string; note: string };
export type ImageRole = "normal" | "before" | "after" | "sketch";
export type Project = { n: string; title: string; material: string; text: string[]; kind: "works" | "toys"; compareKind: "stages" | "inspiration"; images: { src: string; alt: string; caption: string; role: ImageRole; ratio: number }[] };
export const copy = {
  ar: {
    title: "هبة ناصف سلطان | نحاتة", brand: "هبة ناصف", switch: "EN", loading: "بيتشكّل…", drag: "اسحب يمين وشمال عشان تلفّها", scroll: "انزل", soundOn: "إيقاف الصوت", soundOff: "تشغيل الصوت",
    nav: { works: "الأعمال", about: "عنها", contact: "تواصل" },
    filmsLabel: "لفات كاملة", prev: "السابق", next: "التالي",
    worksTitle: "المشاريع",
    about: { title: "هبة ناصف سلطان", alt: "هبة ناصف سلطان", materialsT: "الخامات", techT: "التقنيات", cv: "تحميل السيرة الذاتية" },
    shows: { title: "المعارض والجوائز", kinds: { exhibition: "معرض", award: "جائزة", workshop: "ورشة", other: "" } },
  },
  en: {
    title: "Heba Nasef Sultan | Sculptor", brand: "HEBA NASEF", switch: "عربي", loading: "Taking shape…", drag: "Drag sideways to turn it", scroll: "Scroll", soundOn: "Sound off", soundOff: "Sound on",
    nav: { works: "Works", about: "About", contact: "Contact" },
    filmsLabel: "Full turns", prev: "Previous", next: "Next",
    worksTitle: "Projects",
    about: { title: "Heba Nasef Sultan", alt: "Heba Nasef Sultan", materialsT: "Materials", techT: "Techniques", cv: "Download CV" },
    shows: { title: "Exhibitions & awards", kinds: { exhibition: "Exhibition", award: "Award", workshop: "Workshop", other: "" } },
  },
} as const;
