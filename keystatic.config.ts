import { collection, config, fields, singleton } from "@keystatic/core";

/*
 * Heba's dashboard. In development the content is saved straight into the project files.
 * On the live site she signs in with GitHub and every save becomes a commit, which Vercel then publishes.
 * Kept deliberately small: every field shows Arabic and English side by side, and rarely used settings sit at the bottom.
 */
const github = process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO; // "owner/repo"
const both = (label: string, opts: { multiline?: boolean; description?: string } = {}) =>
  fields.object(
    { ar: fields.text({ label: "عربي", multiline: opts.multiline }), en: fields.text({ label: "English", multiline: opts.multiline }) },
    { label, description: opts.description, layout: [6, 6] },
  );

// Shown next to each photo in the list, so she sees how it appears without opening it.
const ROLE: Record<string, string> = { before: "  ←  قبل · Before", after: "  ←  بعد · After", sketch: "  ←  اسكتش · Sketch" };

export default config({
  storage: github ? { kind: "github", repo: github as `${string}/${string}` } : { kind: "local" },
  ui: {
    brand: { name: "Heba Nasef" },
    navigation: {
      "المشاريع · Projects": ["projects", "order", "toys"],
      "أقسام الموقع · Sections": ["story", "films", "about", "exhibitions", "contact"],
    },
  },
  collections: {
    projects: collection({
      label: "المشاريع · Projects",
      slugField: "title",
      path: "content/projects/*",
      format: { data: "yaml" },
      columns: ["titleAr", "title"],
      schema: {
        title: fields.slug({ name: { label: "اسم المشروع بالإنجليزي · Title in English", description: "العنوان الكبير فوق المشروع لما الموقع يبقى إنجليزي · The big heading above the project on the English site." }, slug: { label: "اسم الملف · File name", description: "مش بيظهر في الموقع. بيتكتب لوحده من الاسم الإنجليزي، سيبيه زي ما هو · Not shown on the site. Filled in from the English title, leave it." } }),
        titleAr: fields.text({ label: "اسم المشروع بالعربي · Title in Arabic", description: "العنوان الكبير فوق المشروع لما الموقع يبقى عربي · The big heading above the project on the Arabic site." }),
        material: both("الخامة · Material", { description: "سطر صغير تحت اسم المشروع، زي: طين أسواني · A small line under the title, e.g. Aswan clay." }),
        text: both("الوصف · Description", { multiline: true, description: "الكلام اللي جنب صور المشروع. سيبي سطر فاضي بين كل فقرة · The text beside the photos. Leave an empty line between paragraphs." }),
        images: fields.array(
          fields.object({
            image: fields.image({ label: "الصورة · Image", description: "ارفعي أي حجم، الموقع بيصغرها لوحده · Any size, the site makes it lighter by itself.", directory: "public/content/projects", publicPath: "/content/projects", validation: { isRequired: true } }),
            caption: both("كلمة تحت الصورة · Caption", { description: "بتظهر تحت الصورة، زي: مرحلة الطين · Shown under the photo, e.g. Clay stage." }),
            role: fields.select({
              label: "تظهر إزاي؟ · How it shows",
              description: "عادية: مع باقي الصور. قبل وبعد: صورتين فوق بعض وهي تسحب خط بينهم. اسكتش: بتظهر كأنها ورقة متلزقة · Normal: with the others. Before + After: two photos with a slider between them. Sketch: shown as a taped paper.",
              options: [
                { label: "عادية · Normal", value: "normal" },
                { label: "قبل: الصورة اللي بنسحب منها · Before", value: "before" },
                { label: "بعد: الصورة اللي بنسحب ليها · After", value: "after" },
                { label: "اسكتش على ورقة · Sketch", value: "sketch" },
              ],
              defaultValue: "normal",
            }),
          }),
          { label: "الصور · Photos", description: "الأولى هي اللي بتظهر الأول. اسحبي من النقط عشان ترتبي · The first shows first. Drag to reorder.", itemLabel: (p) => `${p.fields.caption.fields.ar.value || p.fields.caption.fields.en.value || "صورة · Photo"}${ROLE[p.fields.role.value] ?? ""}` },
        ),
        kind: fields.select({ label: "إعدادات إضافية: شكل العرض · Extra: layout", description: "سيبيها «صور» دايمًا. «رف الشخصيات» خاص بقسم التجارب الرقمية · Keep it on Photos. The toys shelf is only for the digital experiments.", options: [{ label: "صور · Photos", value: "works" }, { label: "رف الشخصيات الرقمية · Digital toys shelf", value: "toys" }], defaultValue: "works" }),
        compareKind: fields.select({
          label: "إعدادات إضافية: نوع السحب · Extra: drag type",
          description: "بيغير الجملة اللي فوق السلايدر بس. بيشتغل لو فيه صورة «قبل» و«بعد» · Only changes the hint above the slider. Used with a Before and an After photo.",
          options: [{ label: "من الخام للنهائي · Raw to final", value: "stages" }, { label: "من الصورة الملهمة للمنحوتة · Inspiration to sculpture", value: "inspiration" }],
          defaultValue: "stages",
        }),
        hidden: fields.checkbox({ label: "اخفي المشروع من الموقع · Hide from the site", description: "المشروع بيفضل محفوظ هنا بس مش بيظهر للناس · Stays saved here but visitors won't see it.", defaultValue: false }),
      },
    }),
    exhibitions: collection({
      label: "المعارض والجوائز · Exhibitions & awards",
      slugField: "title",
      path: "content/exhibitions/*",
      format: { data: "yaml" },
      columns: ["titleAr", "year"],
      schema: {
        title: fields.slug({ name: { label: "الاسم بالإنجليزي · Name in English" }, slug: { label: "اسم الملف · File name", description: "بيتكتب لوحده، سيبيه · Filled in for you, leave it." } }),
        titleAr: fields.text({ label: "الاسم بالعربي · Name in Arabic" }),
        kind: fields.select({ label: "النوع · Type", options: [{ label: "معرض · Exhibition", value: "exhibition" }, { label: "جائزة · Award", value: "award" }, { label: "ورشة · Workshop", value: "workshop" }, { label: "تاني · Other", value: "other" }], defaultValue: "exhibition" }),
        year: fields.text({ label: "السنة · Year", description: "زي 2026 · e.g. 2026" }),
        place: both("المكان · Place", { description: "زي: كلية الفنون الجميلة، الإسكندرية · e.g. Faculty of Fine Arts, Alexandria" }),
        link: fields.url({ label: "لينك، اختياري · Link, optional" }),
      },
    }),
  },
  singletons: {
    story: singleton({
      label: "القصة في أول الموقع · Opening story",
      path: "content/story",
      format: { data: "yaml" },
      schema: {
        scenes: fields.array(
          fields.object({
            kicker: both("السطر الصغير فوق · Small line on top"),
            lines: both("العنوان الكبير · Big title", { multiline: true, description: "كل سطر هنا بيظهر سطر لوحده · Each line here shows as its own line." }),
            text: both("الكلام تحته · Text under it", { multiline: true }),
          }),
          {
            label: "المراحل بالترتيب · The stages in order",
            description: "دي الكلام اللي بيظهر جنب المنحوتة وهي بتتشكل. عددهم ٨ ومربوطين بالحركة، فعدّلي الكلام بس من غير ما تضيفي أو تمسحي · The text beside the forming sculpture. There are 8, tied to the animation: edit the words, don't add or remove.",
            itemLabel: (p) => p.fields.lines.fields.ar.value.split("\n").join(" ") || p.fields.lines.fields.en.value.split("\n").join(" ") || "مرحلة · Stage",
          },
        ),
      },
    }),
    films: singleton({
      label: "الفيديوهات · Films",
      path: "content/films",
      format: { data: "yaml" },
      schema: {
        items: fields.array(
          fields.object({
            video: fields.file({ label: "الفيديو · Video", description: "MP4، يُفضل أقل من ٥ ميجا · MP4, ideally under 5 MB.", directory: "public/video", publicPath: "/video/", validation: { isRequired: true } }),
            poster: fields.image({ label: "صورة قبل ما الفيديو يشتغل · Cover image", directory: "public/video", publicPath: "/video/" }),
            kicker: both("السطر الصغير · Small line"),
            title: both("العنوان · Title"),
            text: both("الوصف · Description", { multiline: true }),
            note: both("ملحوظة صغيرة تحت · Small note under it"),
          }),
          { label: "الفيديوهات بالترتيب · Films in order", description: "بتظهر بعد القصة وتتقلب بالسحب · Shown after the story, swiped one by one.", itemLabel: (p) => p.fields.title.fields.ar.value || p.fields.title.fields.en.value || "فيديو · Film" },
        ),
      },
    }),
    toys: singleton({
      label: "الشخصيات الرقمية · Digital figures",
      path: "content/toys",
      format: { data: "yaml" },
      schema: {
        figures: fields.array(
          fields.object({
            name: both("الاسم · Name"),
            glow: fields.text({ label: "لون الإضاءة ورا الشخصية · Glow colour", description: "كود لون زي #d9892e · A colour code like #d9892e.", defaultValue: "#d9892e" }),
            angles: fields.array(
              fields.object({
                image: fields.image({ label: "الصورة · Image", description: "صورة بخلفية شفافة PNG · A PNG with a transparent background.", directory: "public/img/toys", publicPath: "/img/toys/", validation: { isRequired: true } }),
                mirror: fields.checkbox({ label: "اعكسها يمين وشمال · Mirror it", description: "علشان تستخدمي نفس الصورة للناحية التانية · Reuse the same picture for the other side.", defaultValue: false }),
              }),
              { label: "الزوايا من الشمال لليمين · Angles, turning left to right", description: "السحب بيقلب بينهم بالترتيب ده · Dragging steps through them in this order.", itemLabel: (p) => `${p.fields.image.value?.filename ?? "صورة"}${p.fields.mirror.value ? " ↔" : ""}` },
            ),
          }),
          { label: "الشخصيات · Figures", description: "بتظهر في مشروع شكل عرضه «رف الشخصيات الرقمية» · Shown in the project whose layout is the toys shelf.", itemLabel: (p) => p.fields.name.fields.ar.value || p.fields.name.fields.en.value || "شخصية · Figure" },
        ),
      },
    }),
    order: singleton({
      label: "ترتيب المشاريع · Projects order",
      path: "content/order",
      format: { data: "yaml" },
      schema: {
        projects: fields.array(fields.relationship({ label: "مشروع · Project", collection: "projects" }), {
          label: "اسحبي المشاريع لفوق ولتحت · Drag projects up and down",
          description: "اللي فوق بيظهر الأول في الموقع. أي مشروع جديد بيظهر في الآخر لوحده · Top shows first. New projects appear at the end by themselves.",
          itemLabel: (p) => p.value ?? "",
        }),
      },
    }),
    about: singleton({
      label: "عنها · About",
      path: "content/about",
      format: { data: "yaml" },
      schema: {
        photo: fields.image({ label: "الصورة · Photo", description: "صورتك في قسم «عنها» · Your photo in the About section.", directory: "public/content/about", publicPath: "/content/about" }),
        text: both("النبذة · Bio", { multiline: true, description: "الكلام عنك في قسم «عنها». سيبي سطر فاضي بين كل فقرة · Your bio in the About section. Empty line between paragraphs." }),
        materials: both("الخامات · Materials", { description: "سطر واحد بالخامات اللي بتشتغلي بيها · One line listing your materials." }),
        techniques: both("التقنيات · Techniques", { description: "سطر واحد بالتقنيات · One line listing your techniques." }),
        cv: fields.file({ label: "السيرة الذاتية PDF · CV as a PDF", description: "لو رفعتيها بيظهر زرار «تحميل السيرة الذاتية» في قسم «عنها» · When added, a Download CV button appears in About.", directory: "public/content/about", publicPath: "/content/about/" }),
      },
    }),
    contact: singleton({
      label: "التواصل · Contact",
      path: "content/contact",
      format: { data: "yaml" },
      schema: {
        title: both("العنوان · Heading", { description: "الجملة الكبيرة في آخر الموقع · The big line at the end of the site." }),
        text: both("السطر الصغير · Short line", { description: "تحت الجملة الكبيرة · Under the big line." }),
        email: fields.text({ label: "الإيميل · Email", description: "الناس بتبعتلك عليه لما يدوسوا عليه · Visitors click it to email you." }),
        instagram: fields.text({ label: "إنستجرام بدون @ · Instagram, without @", description: "اسم الحساب بس، والموقع بيعمل اللينك · Just the username, the site makes the link." }),
      },
    }),
  },
});
