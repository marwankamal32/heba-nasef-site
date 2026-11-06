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
      "الموقع · Site": ["projects", "order"],
      "صفحات · Pages": ["about", "contact"],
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
  },
  singletons: {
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
