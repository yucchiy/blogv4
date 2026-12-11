import { createHash, randomUUID } from "node:crypto";
import {
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

export const sha256 = data => createHash("sha256").update(data).digest("hex");

export function ogCacheKey(kind, renderer, descriptor) {
  return sha256(JSON.stringify([kind, renderer, descriptor]));
}

export function readCached(dir, file) {
  try {
    return readFileSync(join(dir, file));
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
    return undefined;
  }
}

export function writeCached(dir, file, data) {
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, `.${file}.${randomUUID()}.tmp`);
  try {
    writeFileSync(tmp, data);
    renameSync(tmp, join(dir, file));
  } finally {
    rmSync(tmp, { force: true });
  }
}

const pending = new Map();

export async function readOrRender(dir, key, render, onHit, onMiss) {
  const file = `${key}.png`;
  let cached;
  try {
    cached = readCached(dir, file);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn("[OG Cache] Failed to read cache", error);
  }
  if (cached) {
    onHit();
    return cached;
  }

  const id = join(dir, file);
  const active = pending.get(id);
  if (active) {
    onHit();
    return active;
  }

  onMiss();
  const task = (async () => {
    const buffer = await render();
    try {
      writeCached(dir, file, buffer);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn("[OG Cache] Failed to write cache", error);
    }
    return buffer;
  })();
  pending.set(id, task);
  try {
    return await task;
  } finally {
    pending.delete(id);
  }
}
