import assert from "node:assert/strict";
import { test } from "node:test";
import { people } from "./people.ts";
import type { Show } from "./site";

const ep = (id: string, guest: string, title = "Money"): Show => ({ n: 1, id, title, guest, cat: "SIP", thumb: "", href: "" });

test("only active people with a full ARN are listed", () => {
  const list = people([{ name: "A One", reg: "ARN-1" }, { name: "B Two", reg: "ARN-2", active: false }, { name: "C Three" }, { name: "D Four", reg: "INA0001" }], []);
  assert.deepEqual(list.map((p) => p.name), ["A One"]);
});
test("episodes match by name, CA is dropped from the address, and most heard comes first", () => {
  const list = people([{ name: "Sneha Jain", reg: "ARN-1" }, { name: "CA Abhishek Mehta", reg: "ARN-2" }], [ep("x", "CA Abhishek Mehta"), ep("y", "Someone", "Why Abhishek Mehta said no"), ep("z", "Rahul Jain")]);
  assert.deepEqual(list.map((p) => [p.slug, p.first, p.talks.map((t) => t.id)]), [["abhishek-mehta", "Abhishek", ["x", "y"]], ["sneha-jain", "Sneha", []]]);
});
