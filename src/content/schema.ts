import { z } from "zod";

const https = z.url({ protocol: /^https$/ });
const Stage = z.object({ id: z.string().regex(/^[a-z0-9-]+$/), label: z.string().min(1), detail: z.string() });
const Project = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1), kicker: z.string(), year: z.number().int(), context: z.string(),
  role: z.string().min(1), problem: z.string().min(1), approach: z.string().min(1),
  stack: z.array(z.string()).min(1),
  figures: z.array(z.object({ value: z.string(), label: z.string() })).max(3).optional(),
  pipeline: z.array(Stage).min(3).max(7),
  gate: z.object({ stage: z.number().int().min(0), rule: z.string() }).optional(),
  media: z.object({
    still: z.string().regex(/^\/media\//), small: z.string().regex(/^\/media\//).optional(),
    phone: z.string().regex(/^\/media\//).optional(), alt: z.string().min(1), source: z.string().optional(),
  }).optional(),
  /** Real material from the project's own repository, presented as the project's exhibit. */
  exhibit: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("languages"), source: z.string(), items: z.array(z.object({ language: z.string(), code: z.string(), script: z.string(), native: z.string(), query: z.string() })).min(1) }),
    z.object({ kind: z.literal("tree"), source: z.string(), lines: z.array(z.object({ path: z.string(), note: z.string() })).min(1) }),
  ]).optional(),
  links: z.object({ code: https.optional(), live: https.optional(), note: z.string().optional() }),
  share: z.object({ ogTitle: z.string().max(70), ogDescription: z.string().max(200) }),
}).refine(p => !p.gate || p.gate.stage < p.pipeline.length, "gate.stage out of range");

export const SiteSchema = z.object({
  person: z.object({ name: z.string(), roleLine: z.string(), tagline: z.string(), location: z.string(),
    availability: z.string(), now: z.string(), email: z.email(),
    intro: z.string().min(1), about: z.array(z.string()).min(1),
    portrait: z.object({ src: z.string().regex(/^\/media\//), alt: z.string().min(1) }).optional(),
    links: z.object({ github: https, linkedin: https, resume: z.string().regex(/^\/[\w./-]+\.pdf$/) }) }),
  capabilities: z.array(z.object({ title: z.string(), line: z.string(), tech: z.array(z.string()).min(1) })).min(1).max(6),
  journey: z.array(z.object({ period: z.string(), title: z.string(), place: z.string(), line: z.string() })),
  principles: z.array(z.object({ title: z.string(), line: z.string() })).min(1),
  projects: z.array(Project).min(1).max(5)
    .refine(ps => new Set(ps.map(p => p.slug)).size === ps.length, "duplicate slug"),
  alsoBuilt: z.array(z.object({ name: z.string(), role: z.string(), oneLine: z.string(), link: https.optional() })),
  credits: z.object({ lines: z.array(z.string()) }),
});

export type Site = z.infer<typeof SiteSchema>;
export type Project = Site["projects"][number];
