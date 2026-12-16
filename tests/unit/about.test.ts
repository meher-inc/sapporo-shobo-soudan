import test from "node:test";
import assert from "node:assert/strict";
import { aboutHtml, ABOUT_TITLE } from "../../src/worker/about.ts";
import { SERVICE } from "../../src/config/service.ts";
import { STATIONS } from "../../src/config/stations.ts";

const html = aboutHtml("https://example.test");
const text = html.replace(/<(script|style|head)[^>]*>[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, "");
const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]!));

test("使い方と料金のページは、JS なしで 800 字以上読め、地域・料金・運営者が入る", () => {
  assert.ok(text.length > 800, `${text.length}字`);
  for (const fact of [ABOUT_TITLE, SERVICE.name, "相談は無料", "民間のサービスです", SERVICE.seller.name, SERVICE.seller.address, SERVICE.seller.email])
    assert.ok(text.includes(fact.replace(/\s+/g, "")), fact);
  for (const s of STATIONS) assert.ok(text.includes(s.name), s.name);
  assert.ok(!text.includes("要確認"), "確認中の印を公開ページに出さない");
});

test("構造化データのよくある質問は、ページに出ている文と同じ", () => {
  const faq = ld.find((j) => j["@type"] === "FAQPage").mainEntity as { name: string; acceptedAnswer: { text: string } }[];
  assert.ok(faq.length > 0);
  for (const q of faq) {
    assert.ok(text.includes(q.name));
    assert.ok(text.includes(q.acceptedAnswer.text));
  }
  assert.equal(ld.find((j) => j["@type"] === "AboutPage").about.areaServed.name, SERVICE.areaServed);
});

test("社外向けの文言の決まりに反する語を使わない", () => {
  for (const w of ["お任せ", "丸ごと", "引き受けます", "すべてやります", "SaaS", "監修", "消防署OB", "公式サービスではありません", "関係ありません", "日本初"])
    assert.ok(!text.includes(w), w);
});
