import type { APIRoute } from "astro";
import { ATOM_CONTENT_TYPE, atomFeed } from "../../lib/digest.ts";

export const GET: APIRoute = () => {
  return new Response(atomFeed(), {
    headers: {
      "Content-Type": ATOM_CONTENT_TYPE,
      "X-Content-Type-Options": "nosniff",
    },
  });
};
