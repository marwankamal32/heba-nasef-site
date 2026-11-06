import Experience from "@/components/Experience";
import { getContent } from "@/lib/content";

export default async function Home() {
  return <Experience content={await getContent()} />;
}
