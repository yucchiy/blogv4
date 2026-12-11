import { join } from "node:path";
import { readCached, sha256, writeCached } from "./og-cache.mjs";

// Full Noto Sans JP static TTFs, pinned to Google Fonts revision 57 and
// checked by content hash. No per-article font subsetting requests.
const FONTS = [
  {
    weight: 400,
    url: "https://fonts.gstatic.com/s/notosansjp/v57/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFBEj75vY0rw_mMI.ttf",
    integrity:
      "88e2476a4c7b99f2349e429440c762b1604f1e28dd32c78313829f1cb36e1164",
  },
  {
    weight: 700,
    url: "https://fonts.gstatic.com/s/notosansjp/v57/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFPYk75vY0rw_mMI.ttf",
    integrity:
      "423533eccc687fde505048b84e5d17a0aa4ad65743649c8cdb7adf01f86adefa",
  },
] as const;

export const fontFingerprint = FONTS.map(({ weight, integrity }) => [
  weight,
  integrity,
]);

async function loadFonts(cacheDir: string) {
  const dir = join(cacheDir, "fonts");
  return Promise.all(
    FONTS.map(async ({ weight, url, integrity }) => {
      const file = `${integrity}.ttf`;
      let data = readCached(dir, file);
      if (!data || sha256(data) !== integrity) {
        const response = await fetch(url, {
          signal: AbortSignal.timeout(30_000),
        });
        if (!response.ok)
          throw new Error(`Noto Sans JP ${weight}: HTTP ${response.status}`);
        data = Buffer.from(await response.arrayBuffer());
        if (sha256(data) !== integrity)
          throw new Error(`Noto Sans JP ${weight}: checksum mismatch`);
        try {
          writeCached(dir, file, data);
        } catch (error) {
          // eslint-disable-next-line no-console
          console.warn("[OG Cache] Failed to save font", error);
        }
      }
      return { name: "Noto Sans JP", data, weight, style: "normal" as const };
    })
  );
}

let fonts: ReturnType<typeof loadFonts> | undefined;

export default function loadGoogleFonts(cacheDir: string) {
  fonts ??= loadFonts(cacheDir).catch(error => {
    fonts = undefined;
    throw error;
  });
  return fonts;
}
