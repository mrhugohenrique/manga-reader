// Vercel Function: proxies MangaDex API and cover images.
// MangaDex sends requests with a browser User-Agent to a bot challenge (403),
// so the browser can't call it directly; this forwards them with our own UA.
// Reached through the rewrites in vercel.json:
//   /api/mangadex/<path>  -> https://api.mangadex.org/<path>
//   /api/covers/<path>    -> https://uploads.mangadex.org/covers/<path>

const TARGETS = {
  api: "https://api.mangadex.org",
  covers: "https://uploads.mangadex.org/covers",
};

const USER_AGENT = "manga-reader/1.0 (+https://github.com/mrhugohenrique/manga-reader)";

export async function GET(request) {
  const url = new URL(request.url);
  const base = TARGETS[url.searchParams.get("__target")];
  const path = url.searchParams.get("__path") ?? "";

  if (!base || path.includes("..")) {
    return new Response("Bad request", { status: 400 });
  }

  // Vercel also adds the rewrite's named capture (:mdpath*) to the query;
  // MangaDex rejects unknown params, so drop our routing params before forwarding.
  for (const name of ["__target", "__path", "mdpath"]) {
    url.searchParams.delete(name);
  }
  const query = url.searchParams.toString();
  const upstreamUrl = `${base}/${path}${query ? `?${query}` : ""}`;

  const upstream = await fetch(upstreamUrl, {
    headers: { "User-Agent": USER_AGENT, Accept: request.headers.get("accept") ?? "*/*" },
    redirect: "manual",
  });

  const headers = new Headers();
  for (const name of ["content-type", "content-length", "etag", "last-modified"]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  // Cache only successful responses, so a brief MangaDex outage or a bad
  // request doesn't keep being served from the CDN after it's resolved.
  let cacheControl = "no-store";
  if (upstream.ok) {
    cacheControl =
      base === TARGETS.covers
        ? "public, max-age=86400, s-maxage=604800"
        : "public, max-age=0, s-maxage=60, stale-while-revalidate=300";
  }
  headers.set("cache-control", cacheControl);

  return new Response(upstream.body, { status: upstream.status, headers });
}
