import { describe, it, expect } from "vitest";
import site from "../../content/site.json";
import { SiteSchema } from "@/content/schema";

const clone = () => structuredClone(site) as any;

describe("SiteSchema", () => {
  it("accepts the real site.json", () => {
    expect(SiteSchema.safeParse(site).success).toBe(true);
  });
  it.each([
    ["duplicate slug", (s: any) => { s.projects[1].slug = s.projects[0].slug; }],
    ["gate.stage out of range", (s: any) => { s.projects[2].gate.stage = 99; }],
    ["empty role", (s: any) => { s.projects[0].role = ""; }],
    ["http GitHub URL", (s: any) => { s.person.links.github = "http://github.com/x"; }],
    ["media.still outside /media/", (s: any) => { s.projects[0].media = { still: "/img/a.jpg", alt: "a" }; }],
  ])("rejects %s", (_name, mutate) => {
    const s = clone();
    mutate(s);
    expect(SiteSchema.safeParse(s).success).toBe(false);
  });
});
