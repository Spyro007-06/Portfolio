import { describe, it, expect } from "vitest";
import site from "../../content/site.json";
import { SiteSchema } from "@/content/schema";
import { routeToLabel, headFor, jsonLdFor, SITE_ORIGIN } from "@/routes";

const s = SiteSchema.parse(site);

describe("routes", () => {
  it("reads project routes with and without trailing slashes", () => {
    expect(routeToLabel("/")).toBe("cold");
    expect(routeToLabel("/work/voice-rag")).toBe("work:voice-rag");
    expect(routeToLabel("/work/voice-rag/")).toBe("work:voice-rag");
    expect(routeToLabel("/nope/")).toBeNull();
  });
  it("builds absolute head URLs per page", () => {
    const h = headFor("/work/musify/", s);
    expect(h.url).toBe(SITE_ORIGIN + "/work/musify/");
    expect(h.image).toBe(SITE_ORIGIN + "/og/musify.png");
    expect(headFor("/", s).image).toBe(SITE_ORIGIN + "/og/home.png");
    expect(h.title).not.toBe(headFor("/", s).title);
  });
  it("describes the person on home and the project on a case study", () => {
    expect(jsonLdFor("/", s)["@graph"]).toMatchObject([{ "@type": "WebSite" }, { "@type": "ProfilePage", mainEntity: { name: s.person.name } }]);
    expect(jsonLdFor("/work/musify/", s)["@graph"]).toMatchObject([{ name: "Musify", url: SITE_ORIGIN + "/work/musify/" }, { "@type": "BreadcrumbList" }]);
  });
});
