import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../keystatic.config";

/*
 * Without the GitHub setting the dashboard edits files directly and has no sign-in,
 * so on the live site it is switched off until GitHub is connected. On your computer it always works.
 */
const open = process.env.NODE_ENV === "development" || !!process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO;
const handler = makeRouteHandler({ config });
const closed = async () => new Response("Not Found", { status: 404 });
export const GET = open ? handler.GET : closed;
export const POST = open ? handler.POST : closed;
