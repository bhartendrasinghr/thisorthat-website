import assert from "node:assert/strict";
import { test } from "node:test";
import { articleHref } from "./library-text.ts";
import { topicOf } from "./topics.ts";

test("an article's own topic wins over its category", () => { assert.equal(topicOf("home", "Retirement"), "home"); assert.equal(topicOf(undefined, "Retirement"), "retirement"); assert.equal(topicOf(undefined, "Something new"), "wealth"); });
test("a topic nobody knows stops the build", () => assert.throws(() => topicOf("retire", "")));
test("an address holds plain words only", () => { assert.equal(articleHref("Why Your SIP Feels Like It's Doing Nothing"), "article-why-your-sip-feels-like-its-doing-nothing.html"); assert.equal(articleHref("best-mutual-fund"), "article-best-mutual-fund.html"); });
