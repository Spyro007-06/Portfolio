import siteJson from "../../content/site.json";
import { SITE_ORIGIN } from "@/routes";

export function GET() {
  const urls = ["/", ...siteJson.projects.map(p => `/work/${p.slug}/`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE_ORIGIN}${u}</loc></url>`).join("\n")}
</urlset>
`, { headers: { "Content-Type": "application/xml" } });
}
