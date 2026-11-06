import { notFound } from "next/navigation";
import KeystaticApp from "./keystatic";
import Preview from "./Preview";

// Same rule as the API route: no dashboard on the live site until GitHub sign-in is set up.
const open = process.env.NODE_ENV === "development" || !!process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO;

export default function Layout() {
  if (!open) notFound();
  return <><KeystaticApp /><Preview /></>;
}
