import assert from "node:assert/strict";
import { test } from "node:test";
import { groups, layout, type Lens, month, priceMove, SAMPLE, share, sum, treemap } from "./portfolio.ts";

const H = SAMPLE.holdings;

test("the month adds up, in total and fund by fund", () => {
  const m = month(H);
  assert.equal(m.before + m.added - m.out + m.prices, m.now);
  assert.equal(H.reduce((t, h) => t + priceMove(h), 0), m.prices);
  assert.deepEqual([m.now, m.before, m.added, m.out, m.prices, m.addedIn, m.outOf], [2400000, 2399400, 35000, 20000, -14400, 5, 1]);
  assert.equal(sum(H, "cost"), 1920000);
});

test("every way of grouping holds every fund once", () => {
  for (const lens of ["kind", "house", "plan"] as Lens[]) {
    const g = groups(H, lens);
    assert.equal(g.reduce((t, x) => t + x.value, 0), sum(H));
    assert.equal(g.flatMap((x) => x.items).length, H.length);
    assert.ok(g.every((x, i) => !i || g[i - 1].value >= x.value));
  }
  assert.equal(share(groups(H, "plan")[0].value, sum(H)), "77.5%");
});

test("a block's area matches its value, and no block leaves its space", () => {
  const values = [48, 30, 24, 24, 18, 12, 12], area = { x: 10, y: 20, w: 400, h: 300 };
  const boxes = treemap(values, area);
  boxes.forEach((b, i) => {
    assert.ok(Math.abs(b.w * b.h - (values[i] / 168) * 120000) < 1e-6);
    assert.ok(b.x >= 10 - 1e-6 && b.y >= 20 - 1e-6 && b.x + b.w <= 410 + 1e-6 && b.y + b.h <= 320 + 1e-6);
  });
  for (const phone of [true, false]) for (const lens of ["kind", "house", "plan"] as Lens[])
    for (const g of layout(groups(H, lens), 350, 600, phone)) for (const { box: b } of g.blocks) assert.ok(b.x + b.w <= 350.001 && b.y + b.h <= 600.001);
});
