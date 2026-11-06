import Experience from "@/components/Experience";
import { getContent } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export default async function Home() {
  const content = await getContent(), { about, contact } = content.en;
  // Tells Google who the site is about, so a search for her name can show her photo, links and role.
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Heba Nasef Sultan",
    alternateName: "هبة ناصف سلطان",
    jobTitle: "Sculptor and visual artist",
    url: SITE_URL,
    image: about.photo ? `${SITE_URL}${about.photo}` : undefined,
    email: contact.email ? `mailto:${contact.email}` : undefined,
    alumniOf: { "@type": "CollegeOrUniversity", name: "Alexandria University, Faculty of Fine Arts" },
    sameAs: contact.instagram ? [`https://www.instagram.com/${contact.instagram}`] : [],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Experience content={content} />
    </>
  );
}
