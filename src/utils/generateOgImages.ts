import { Resvg } from "@resvg/resvg-js";
import { type CollectionEntry } from "astro:content";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import satori, { type SatoriOptions } from "satori";
import { SITE } from "@/config";
import loadGoogleFonts, { fontFingerprint } from "./loadGoogleFont";
import { ogCacheKey, readOrRender, sha256 } from "./og-cache.mjs";
import postOgImage from "./og-templates/post";
import projectOgImage from "./og-templates/project";
import siteOgImage from "./og-templates/site";

const CACHE_DIR = join(process.cwd(), ".og-image-cache", "v3");

const renderer = {
  target: [process.platform, process.arch],
  fonts: fontFingerprint,
  // The descriptor covers layout changes; these files also catch changes to
  // shared rendering and to the exact Satori/resvg dependency graph.
  inputs: [
    "package-lock.json",
    "pnpm-lock.yaml",
    "src/utils/generateOgImages.ts",
    "src/utils/loadGoogleFont.ts",
    "src/utils/og-cache.mjs",
  ].map(file => sha256(readFileSync(join(process.cwd(), file)))),
};

type OgDescriptor = {
  tree: Parameters<typeof satori>[0];
  options: Pick<SatoriOptions, "embedFont"> & { width: number; height: number };
};

function generate(kind: string, label: string, descriptor: OgDescriptor) {
  const key = ogCacheKey(kind, renderer, descriptor);
  return readOrRender(
    join(CACHE_DIR, "images"),
    key,
    async () => {
      const svg = await satori(descriptor.tree, {
        ...descriptor.options,
        fonts: await loadGoogleFonts(CACHE_DIR),
      });
      return new Resvg(svg).render().asPng();
    },
    // eslint-disable-next-line no-console
    () => console.log(`[OG Cache] Using cached image for: ${label}`),
    // eslint-disable-next-line no-console
    () => console.log(`[OG Cache] Generating new image for: ${label}`)
  );
}

export async function generateOgImageForPost(
  post: CollectionEntry<"blog"> | CollectionEntry<"projects">
) {
  const { title, description } = post.data;
  const templateProps = { title, description, siteTitle: SITE.title };
  return "type" in post.data && post.data.type === "unity-weekly"
    ? generate("weekly", title, projectOgImage(templateProps))
    : generate("post", title, postOgImage(templateProps));
}

export async function generateOgImageForSite() {
  return generate(
    "site",
    SITE.title,
    siteOgImage({
      title: SITE.title,
      description: SITE.desc,
      hostname: new URL(SITE.website).hostname,
    })
  );
}
