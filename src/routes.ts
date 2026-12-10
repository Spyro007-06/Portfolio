import type { Site } from "@/content/schema";

export const SITE_ORIGIN = "https://tharunblportfolio.netlify.app";

const trim = (path: string) => (path.endsWith("/") ? path : path + "/");

export function routeToLabel(path: string): string | null {
  const p = trim(path);
  if (p === "/") return "cold";
  const m = /^\/work\/([a-z0-9-]+)\/$/.exec(p);
  return m ? `work:${m[1]}` : null;
}

export interface Head { title: string; description: string; url: string; image: string }

export function headFor(path: string, site: Site): Head {
  const label = routeToLabel(path);
  const project = label?.startsWith("work:") ? site.projects.find(p => `work:${p.slug}` === label) : undefined;
  const { name, roleLine, tagline } = site.person;
  return {
    title: project ? project.share.ogTitle : `${name} — ${roleLine}`,
    description: project ? project.share.ogDescription : `${roleLine}. ${tagline}`,
    url: SITE_ORIGIN + (project ? `/work/${project.slug}/` : "/"),
    image: `${SITE_ORIGIN}/og/${project ? project.slug : "home"}.png`,
  };
}
