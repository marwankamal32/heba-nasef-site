"use client";
import { useEffect, useState } from "react";

/*
 * A preview of the site beside the dashboard.
 * On her computer it reloads by itself after every save. On the live site a save is published by Vercel,
 * which takes about a minute, so there she presses Reload after that.
 */
export default function Preview() {
  const [open, setOpen] = useState(false);
  const [help, setHelp] = useState(false);
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [key, setKey] = useState(0);
  const [path, setPath] = useState("/#works");
  const local = !process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO;

  useEffect(() => {
    const w = window as Window & { __hebaFetch?: boolean };
    if (w.__hebaFetch) return;
    w.__hebaFetch = true;
    const original = window.fetch.bind(window);
    window.fetch = async (...args) => {
      const res = await original(...args);
      const url = typeof args[0] === "string" ? args[0] : args[0] instanceof URL ? args[0].href : args[0].url;
      if (res.ok && url.includes("/api/keystatic/update")) setTimeout(() => window.dispatchEvent(new Event("heba-saved")), 600);
      return res;
    };
  }, []);
  // Heba always works on the live version, so the branch controls (a developer tool) are hidden:
  // the branch picker with its menu at the top of the sidebar, and the "Current branch" box on the home page.
  useEffect(() => {
    const hide = () => {
      const picker = document.querySelector<HTMLElement>('input[aria-label="Current branch"]');
      let box = picker?.parentElement ?? null;
      while (box && box.querySelectorAll("button").length < 2) box = box.parentElement;
      if (box && box.style.display !== "none") box.style.display = "none";
      document.querySelectorAll<HTMLElement>("section").forEach((sec) => {
        if (/^current branch$/i.test(sec.querySelector("h2")?.textContent?.trim() ?? "") && sec.style.display !== "none") sec.style.display = "none";
      });
    };
    hide();
    const watch = new MutationObserver(hide);
    watch.observe(document.body, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);
  // The dashboard removes a list item (a photo, a project in the order) on the first tap of its bin icon.
  // Catch that tap first and ask, then let it through only if she says yes.
  useEffect(() => {
    let pass = false;
    const bin = (t: EventTarget | null) => {
      const b = (t as Element | null)?.closest?.("button");
      return b && b.closest("[role=gridcell]") && !b.textContent?.trim() && b.querySelector("svg") ? (b as HTMLButtonElement) : null;
    };
    const block = (e: Event) => {
      if (pass) return;
      const b = bin(e.target);
      if (!b) return;
      if (e instanceof KeyboardEvent && e.key !== "Enter" && e.key !== " ") return;
      e.stopPropagation(); e.preventDefault();
      if (e.type !== "click" && e.type !== "keydown") return;
      if (!window.confirm("متأكدة إنك عايزة تشيليها؟ مش هتتمسح نهائي غير لما تدوسي Save.\n\nRemove this? Nothing is deleted until you press Save.")) return;
      pass = true; b.click(); pass = false;
    };
    const types = ["pointerdown", "mousedown", "pointerup", "mouseup", "click", "keydown", "keyup", "touchstart", "touchend"];
    types.forEach((t) => document.addEventListener(t, block, { capture: true, passive: false }));
    return () => types.forEach((t) => document.removeEventListener(t, block, true));
  }, []);
  useEffect(() => {
    const reload = () => setKey((k) => k + 1);
    window.addEventListener("heba-saved", reload);
    return () => window.removeEventListener("heba-saved", reload);
  }, []);

  const btn: React.CSSProperties = { font: "600 13px system-ui, sans-serif", border: "1px solid #444", background: "#1b1b1b", color: "#eee", borderRadius: 8, padding: "7px 12px", cursor: "pointer" };
  return (
    <>
      <div style={{ position: "fixed", right: 16, bottom: 16, zIndex: 1001, display: "flex", gap: 8 }}>
        <button type="button" onClick={() => { setHelp(!help); setOpen(false); }} style={{ ...btn, padding: "10px 16px", boxShadow: "0 4px 16px #0006" }}>
          {help ? "✕" : "؟ مساعدة · Help"}
        </button>
        <button type="button" onClick={() => { setOpen(!open); setHelp(false); }} style={{ ...btn, background: open ? "#333" : "#7a2e2e", border: "none", padding: "10px 16px", boxShadow: "0 4px 16px #0006" }}>
          {open ? "إغلاق المعاينة ✕ Close" : "معاينة الموقع · Preview 👁"}
        </button>
      </div>
      {help && (
        <aside dir={lang === "ar" ? "rtl" : "ltr"} style={{ position: "fixed", right: 16, bottom: 70, zIndex: 1000, width: "min(420px, calc(100vw - 32px))", maxHeight: "75vh", overflow: "auto", background: "#161616", color: "#eee", border: "1px solid #333", borderRadius: 12, padding: 18, font: "14px/1.7 system-ui, sans-serif", boxShadow: "0 8px 32px #000a" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <b style={{ fontSize: 16 }}>{lang === "ar" ? "إزاي أستخدم اللوحة؟" : "How to use the dashboard"}</b>
            <button type="button" style={btn} onClick={() => setLang(lang === "ar" ? "en" : "ar")}>{lang === "ar" ? "English" : "عربي"}</button>
          </div>
          <ol style={{ margin: 0, paddingInlineStart: 20 }}>
            {(lang === "ar" ? HELP_AR : HELP_EN).map(([title, body]) => <li key={title} style={{ marginBottom: 10 }}><b>{title}</b><br /><span style={{ color: "#bbb" }}>{body}</span></li>)}
          </ol>
        </aside>
      )}
      {open && (
        <aside dir="rtl" style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: "min(48vw, 760px)", zIndex: 1000, background: "#111", borderLeft: "1px solid #333", display: "flex", flexDirection: "column", boxShadow: "-8px 0 24px #0008" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", padding: 10, borderBottom: "1px solid #333", flexWrap: "wrap" }}>
            <select value={path} onChange={(e) => { setPath(e.target.value); setKey((k) => k + 1); }} style={btn}>
              <option value="/#works">المشاريع</option>
              <option value="/#about">عنها</option>
              <option value="/#contact">التواصل</option>
              <option value="/">بداية الموقع</option>
            </select>
            <button type="button" style={btn} onClick={() => setKey((k) => k + 1)}>تحديث ↻</button>
            <a href={path} target="_blank" rel="noreferrer" style={{ ...btn, textDecoration: "none" }}>فتح في تاب جديدة ↗</a>
            <span style={{ color: "#999", font: "12px system-ui, sans-serif" }}>
              {local ? "بتتحدث لوحدها بعد كل حفظ" : "بعد الحفظ استني دقيقة ودوسي تحديث"}
            </span>
          </div>
          <iframe key={key} src={path} title="Preview" style={{ flex: 1, border: 0, width: "100%", background: "#111" }} />
        </aside>
      )}
    </>
  );
}

const HELP_AR: [string, string][] = [
  ["مشروع جديد", "ادخلي «المشاريع» من الشمال، ودوسي الزرار الأزرق Add فوق. اكتبي الاسم والخامة والوصف، وارفعي الصور، ودوسي Create."],
  ["تعديل مشروع", "دوسي على اسمه، غيّري اللي عايزاه، ودوسي Save فوق."],
  ["الصور", "في «الصور» دوسي Add وارفعي الصورة. الموقع بيصغرها لوحده. لو عايزة إطار تسحبي فيه بين صورتين، خلي واحدة «قبل» والتانية «بعد»."],
  ["الترتيب", "ادخلي «ترتيب المشاريع» واسحبي المشاريع لفوق ولتحت، وبعدين Save."],
  ["إخفاء أو حذف", "عشان تخفي مشروع من غير ما يتمسح: علّمي على «اخفي المشروع» تحت. والحذف من أيقونة السلة 🗑 فوق جنب Save."],
  ["باقي الأقسام", "من القايمة اللي على الشمال: «القصة في أول الموقع» و«الفيديوهات» و«الشخصيات الرقمية» و«المعارض والجوائز». وملف السيرة الذاتية بيترفع من «عنها»."],
  ["الأيقونات اللي فوق جنب Save", "من الشمال لليمين: ↺ ترجّع آخر نسخة محفوظة، 🗑 حذف، نسخ المشروع، لصق، عمل نسخة تانية منه. غالبًا مش هتحتاجيهم."],
  ["تشوفي النتيجة", "دوسي «معاينة الموقع» تحت. على الموقع الأونلاين التعديل بيظهر بعد حوالي دقيقة."],
];
const HELP_EN: [string, string][] = [
  ["New project", "Open Projects on the left and press the blue Add button at the top. Write the title, material and description, add photos, then press Create."],
  ["Edit a project", "Click its name, change what you need, then press Save at the top."],
  ["Photos", "Under Photos press Add and upload. The site resizes them for you. For a frame you drag between two photos, set one to Before and the other to After."],
  ["Order", "Open Projects order, drag projects up and down, then Save."],
  ["Hide or delete", "To hide a project without deleting it, tick Hide at the bottom. Delete is the bin icon 🗑 next to Save."],
  ["Other sections", "From the menu on the left: Opening story, Films, Digital figures and Exhibitions & awards. Your CV is uploaded under About."],
  ["Icons next to Save", "Left to right: ↺ undo back to the last save, 🗑 delete, copy, paste, duplicate the project. You will rarely need them."],
  ["See the result", "Press Preview at the bottom. On the live site a change shows up after about a minute."],
];
