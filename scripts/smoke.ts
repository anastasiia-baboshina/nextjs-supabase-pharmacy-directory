/**
 * End-to-end smoke test against a running server (needs a populated database):
 *   npm run build && npm start &   then   BASE_URL=http://localhost:3000 npm run smoke
 */
const base = process.env.BASE_URL ?? "http://localhost:3000";
let failures = 0;

async function check(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`ok   ${name}`);
  } catch (e) {
    failures++;
    console.error(`FAIL ${name}: ${(e as Error).message}`);
  }
}
function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}
const get = (path: string) => fetch(base + path, { redirect: "manual" });

await check("home page renders the search form", async () => {
  const res = await get("/");
  assert(res.status === 200, `status ${res.status}`);
  assert((await res.text()).includes('name="postcode"'), "no postcode input");
});

await check("API: nearest pharmacies sorted by distance", async () => {
  const res = await get("/api/pharmacies/nearest?postcode=M1%201AE&limit=10");
  assert(res.status === 200, `status ${res.status}`);
  const body = (await res.json()) as { results: { distanceMetres: number; slug: string }[] };
  assert(body.results.length > 0, "no results");
  const d = body.results.map((r) => r.distanceMetres);
  assert(d.every((x, i) => i === 0 || (d[i - 1] ?? 0) <= x), "not sorted");
});

await check("API: invalid postcode -> 400, unknown postcode -> 404", async () => {
  assert((await get("/api/pharmacies/nearest?postcode=hello")).status === 400, "expected 400");
  assert((await get("/api/pharmacies/nearest?postcode=ZZ99%209ZZ")).status === 404, "expected 404");
});

await check("search page shows friendly error for a bad postcode", async () => {
  const res = await get("/search?postcode=%3Cb%3Ebad");
  assert(res.status === 200, `status ${res.status}`);
  assert((await res.text()).includes("doesn&#x27;t look like a UK postcode"), "no message");
});

let slug = "";
await check("sitemap.xml lists pharmacy pages; robots.txt points to it", async () => {
  const xml = await (await get("/sitemap.xml")).text();
  const m = /\/pharmacy\/([a-z0-9-]+)<\/loc>/.exec(xml);
  assert(m?.[1], "no pharmacy URL in sitemap");
  slug = m[1];
  const robots = await (await get("/robots.txt")).text();
  assert(/Sitemap: .*\/sitemap\.xml/.test(robots), "robots.txt has no sitemap line");
});

await check("pharmacy page has metadata and Pharmacy JSON-LD", async () => {
  const res = await get(`/pharmacy/${slug}`);
  assert(res.status === 200, `status ${res.status}`);
  const html = await res.text();
  assert(/<title>[^<]+<\/title>/.test(html), "no <title>");
  assert(html.includes('rel="canonical"'), "no canonical link");
  const ld = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(html);
  assert(ld?.[1] && JSON.parse(ld[1])["@type"] === "Pharmacy", "no Pharmacy JSON-LD");
});

await check("unknown pharmacy -> 404", async () => {
  assert((await get("/pharmacy/does-not-exist-zzzzz")).status === 404, "expected 404");
});

await check("area listing page renders", async () => {
  const res = await get("/area/nottingham");
  assert(res.status === 200, `status ${res.status}`);
});

if (failures) {
  console.error(`${failures} smoke check(s) failed`);
  process.exit(1);
}
console.log("All smoke checks passed");
export {};
