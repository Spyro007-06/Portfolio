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
  const { name, roleLine, intro } = site.person;
  return {
    title: project ? project.share.ogTitle : `${name} — ${roleLine}`,
    description: project ? project.share.ogDescription : intro,
    url: SITE_ORIGIN + (project ? `/work/${project.slug}/` : "/"),
    image: `${SITE_ORIGIN}/og/${project ? project.slug : "home"}.png`,
  };
}

/** schema.org data for search engines: who the site is about, and what each case study is. */
export function jsonLdFor(path: string, site: Site) {
  const { person } = site;
  const head = headFor(path, site);
  const home = SITE_ORIGIN + "/";
  const project = site.projects.find(p => head.url === `${home}work/${p.slug}/`);
  const [jobTitle, employer] = person.now.split(", ");
  const author = {
    "@type": "Person", "@id": home + "#person", name: person.name, alternateName: person.name.replaceAll(".", ""),
    url: home, image: home + "media/portrait-main.webp", description: person.intro,
    jobTitle, worksFor: employer && { "@type": "Organization", name: employer },
    homeLocation: { "@type": "Place", name: person.location },
    knowsAbout: site.capabilities.map(c => c.title),
    sameAs: [person.links.github, person.links.linkedin],
  };
  const graph = project
    ? [
        {
          "@type": "SoftwareSourceCode", name: project.title, description: head.description, url: head.url, image: head.image,
          codeRepository: project.links.code, keywords: project.stack.join(", "), author,
        },
        {
          "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: person.name, item: home },
            { "@type": "ListItem", position: 2, name: project.title, item: head.url },
          ],
        },
      ]
    : [
        { "@type": "WebSite", name: person.name, url: home },
        { "@type": "ProfilePage", url: home, name: head.title, mainEntity: author },
      ];
  return { "@context": "https://schema.org", "@graph": graph };
}
