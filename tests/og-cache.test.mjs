import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { ogCacheKey, readOrRender } from "../src/utils/og-cache.mjs";
import post from "../src/utils/og-templates/post.js";
import weekly from "../src/utils/og-templates/project.js";
import site from "../src/utils/og-templates/site.js";

const article = { title: "Unity 6.6", description: "元の紹介文", siteTitle: "yucchiy's note" };
const renderer = { shared: "v1", font: "pinned" };
const key = (kind, descriptor, env = renderer) => ogCacheKey(kind, env, descriptor);

test("normal posts ignore input not drawn in the image", () => {
  const original = key("post", post(article));
  assert.equal(key("post", post({ ...article, description: "本文変更", body: "変更" })), original);
  assert.notEqual(key("post", post({ ...article, title: "Unity 6.7" })), original);
  assert.notEqual(key("post", post({ ...article, siteTitle: "blog" })), original);
});

test("weekly descriptions invalidate only when shown", () => {
  assert.notEqual(key("weekly", weekly(article)), key("weekly", weekly({ ...article, description: "更新" })));
  const long = { ...article, title: "あ".repeat(71) };
  assert.equal(key("weekly", weekly(long)), key("weekly", weekly({ ...long, description: "更新" })));
});

test("template-only and shared-renderer changes affect pixels even with unchanged article inputs", () => {
  const original = weekly(article);
  const changedLayout = structuredClone(original);
  changedLayout.tree.props.style.background = "#fff";
  assert.notEqual(key("weekly", original), key("weekly", changedLayout));
  assert.notEqual(key("post", post(article)), key("post", post(article), { ...renderer, shared: "v2" }));
  assert.notEqual(key("post", post(article)), key("post", post(article), { ...renderer, font: "updated" }));
  const siteProps = { title: "Blog", description: "Description", hostname: "example.com" };
  assert.notEqual(key("site", site(siteProps)), key("site", site({ ...siteProps, hostname: "example.net" })));
});

test("cold, warm and incremental builds render only needed images", async () => {
  const dir = mkdtempSync(join(tmpdir(), "og-cache-test-"));
  const one = key("post", post(article));
  const two = key("post", post({ ...article, title: "New article" }));
  const three = key("weekly", weekly(article));
  const calls = [];
  const get = k => readOrRender(dir, k, async () => {
    calls.push(k);
    return Buffer.from(k);
  }, () => {}, () => {});
  try {
    await Promise.all([get(one), get(three), get(one)]);
    assert.deepEqual(calls, [one, three]);
    await Promise.all([get(one), get(three)]);
    assert.deepEqual(calls, [one, three]);
    await Promise.all([get(one), get(two), get(three)]);
    assert.deepEqual(calls, [one, three, two]);
    const amended = weekly(article);
    amended.tree.props.style.background = "#fff";
    const newWeekly = key("weekly", amended);
    await Promise.all([get(one), get(two), get(newWeekly)]);
    assert.deepEqual(calls, [one, three, two, newWeekly]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
