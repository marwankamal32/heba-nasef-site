export type Lang = "ar" | "en";
export type Film = { src: string; poster: string; kicker: string; title: string; text: string; note: string };
export type ImageRole = "normal" | "before" | "after" | "sketch";
export type Project = { n: string; title: string; material: string; text: string[]; kind: "works" | "toys"; compareKind: "stages" | "inspiration"; images: { src: string; alt: string; caption: string; role: ImageRole; ratio: number }[] };
export const copy = {
  ar: {
    title: "هبة ناصف سلطان | نحاتة", brand: "هبة ناصف", switch: "EN", loading: "بيتشكّل…", prototype: "نسخة تطوير", drag: "اسحب يمين وشمال عشان تلفّها", scroll: "انزل", soundOn: "إيقاف الصوت", soundOff: "تشغيل الصوت",
    nav: { works: "الأعمال", about: "عنها", contact: "تواصل" },
    chapters: ["من الطين", "الاسكتش", "الطين", "الجبس", "البتينة", "فرس البحر", "الغنيمة", "رأس السمكة"],
    films: [
      { src: "/video/fish-turntable.mp4", poster: "/video/fish-poster.jpg", kicker: "لفة كاملة", title: "سمكتان متداخلتان", text: "دراسة نحتية تجريدية لفكرة التداخل والانسيابية، تركز على الحركة العضوية والتوازن البصري.", note: "مجسم مولد من صور العمل" },
      { src: "/video/scrap-turntable.mp4", poster: "/video/scrap-poster.jpg", kicker: "لفة كاملة", title: "رأس سمكة معلقة بسنارة", text: "تروس وسلاسل وأجزاء ميكانيكية مستهلكة، أعيد استخدامها في مجسم يعتمد على تقنية التجميع.", note: "مجسم مولد من صور العمل" },
    ] as Film[],
    filmsLabel: "لفات كاملة", prev: "السابق", next: "التالي",
    scenes: [
      { kicker: "هبة ناصف سلطان · نحاتة", lines: ["من الطين."], text: "كتلة واحدة، وأربع مراحل، وخامات كتير. انزل وشوف." },
      { kicker: "المرحلة ١ من ٤", lines: ["الفكرة", "والاسكتش"], text: "دراسة خطية أولية بالقلم الرصاص لاستكشاف الكتلة والتفرغات والحركة." },
      { kicker: "المرحلة ٢ من ٤", lines: ["البناء", "والتشكيل"], text: "تجسيد الفكرة ثلاثية الأبعاد باستخدام خامة الطين." },
      { kicker: "المرحلة ٣ من ٤", lines: ["الصب", "والاستنساخ"], text: "قالب جبسي للعمل، ثم صبه بخامة البوليستر لإعطاء الصلابة والدقة المطلوبين." },
      { kicker: "المرحلة ٤ من ٤", lines: ["الإنهاء", "والتبتين"], text: "ببتينة نحاسية وخضراء معتّقة تبرز تفاصيل التشكيل والبروزات وعمق التجاويف." },
      { kicker: "خشب طبيعي مصقول", lines: ["فرس", "البحر"], text: "نحت مباشر على الخشب، من الكتلة المصمتة حتى المنتج النهائي المصقول." },
      { kicker: "طين أسواني", lines: ["الغنيمة"], text: "العلاقة العميقة بين الإنسان والبحر: صياد يحمل صيده الثمين على رأسه وكتفيه بوقار وفخر." },
      { kicker: "خردة حديد وأجزاء ميكانيكية", lines: ["رأس سمكة", "بسنارة"], text: "تروس وسلاسل مستهلكة، أعيد استخدامها في مجسم يعتمد على تقنية التجميع." },
    ],
    worksTitle: "المشاريع",
    about: { title: "هبة ناصف سلطان", alt: "هبة ناصف سلطان", materialsT: "الخامات", techT: "التقنيات" },
  },
  en: {
    title: "Heba Nasef Sultan | Sculptor", brand: "HEBA NASEF", switch: "عربي", loading: "Taking shape…", prototype: "Work in progress", drag: "Drag sideways to turn it", scroll: "Scroll", soundOn: "Sound off", soundOff: "Sound on",
    nav: { works: "Works", about: "About", contact: "Contact" },
    chapters: ["From clay", "The sketch", "Clay", "Plaster", "Patina", "Seahorse", "Al-Ghanima", "Fish head"],
    films: [
      { src: "/video/fish-turntable.mp4", poster: "/video/fish-poster.jpg", kicker: "Full turn", title: "Two intertwined fish", text: "An abstract study of intertwining and flow, focused on organic movement and visual balance.", note: "3D model generated from photos of the work" },
      { src: "/video/scrap-turntable.mp4", poster: "/video/scrap-poster.jpg", kicker: "Full turn", title: "A fish head on a hook", text: "Worn gears, chains and machine parts, reused in a sculpture built with assemblage.", note: "3D model generated from photos of the work" },
    ] as Film[],
    filmsLabel: "Full turns", prev: "Previous", next: "Next",
    scenes: [
      { kicker: "Heba Nasef Sultan · Sculptor", lines: ["From clay."], text: "One mass, four stages, many materials. Scroll to see it take shape." },
      { kicker: "Stage 1 of 4", lines: ["The idea", "and sketch"], text: "A first line study in pencil, exploring mass, voids and movement." },
      { kicker: "Stage 2 of 4", lines: ["Building", "and forming"], text: "The idea becomes three-dimensional in clay." },
      { kicker: "Stage 3 of 4", lines: ["Casting", "and replication"], text: "A plaster mould of the work, then a polyester cast for strength and precision." },
      { kicker: "Stage 4 of 4", lines: ["Finishing", "and patina"], text: "An aged copper and green patina brings out the forms, the ridges and the depth of the hollows." },
      { kicker: "Polished natural wood", lines: ["The", "seahorse"], text: "Direct carving in wood, from the solid block to the polished final piece." },
      { kicker: "Aswan clay", lines: ["Al-Ghanima"], text: "The deep bond between people and the sea: a fisherman carrying his prized catch on his head and shoulders with dignity and pride." },
      { kicker: "Scrap iron and machine parts", lines: ["A fish head", "on a hook"], text: "Worn gears and chains, reused in a sculpture built with assemblage." },
    ],
    worksTitle: "Projects",
    about: { title: "Heba Nasef Sultan", alt: "Heba Nasef Sultan", materialsT: "Materials", techT: "Techniques" },
  },
} as const;
