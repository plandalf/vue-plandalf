import { test } from "node:test";
import assert from "node:assert/strict";
import { settings, element, validate, controls, load } from "./src/options.ts";
test("settings and loading", () => {
  for (const host of [
    "plandalf.dev",
    "https://x.plandalf.dev",
    "x.plandalf.dev.evil",
    "x.plandalf.dev/",
    "-a.plandalf.dev",
    "<x>",
  ])
    assert.throws(() => settings({ host }), /host/);
  assert.throws(() => settings({ mode: "demo" }));
  assert.throws(() => settings({ loadOnEveryPage: "false" }));
  assert.equal(settings(null).host, "admin.plandalf.dev");
  let script;
  globalThis.document = {
    querySelector: () => script,
    createElement: () => ({}),
    head: { append: (s) => (script = s) },
  };
  load("SHOP.plandalf.dev");
  const first = script;
  load("shop.plandalf.dev");
  assert.equal(script, first);
  assert.equal(script.async, true);
  assert.equal(script.src, "https://shop.plandalf.dev/js/plandalf-sdk.js");
  delete globalThis.document;
});
test("validation and key changes", () => {
  const build = (p, k = "buy") =>
    element(
      k,
      { file: "page", label: "Buy", ...p },
      settings({ mode: "test" }),
      true,
    );
  for (const k of Object.keys(controls)) {
    for (const v of [
      "",
      null,
      "../bad",
      'x" onclick="',
      "javascript:bad",
      "<img>",
    ])
      assert.throws(() => build({ link: v, timer: v }, k), /page /);
    for (const { key, choices } of controls[k])
      if (choices) {
        for (const value in choices)
          build({ link: "x", timer: "t", [key]: value }, k);
        assert.throws(() =>
          build({ link: "x", timer: "t", [key]: "__proto__" }, k),
        );
      }
  }
  const d = build({ link: " &nbsp;https://shop.test/c/ABC_1-2/?x=y#z " });
  assert.equal(d.link, "ABC_1-2");
  assert.equal(d.mode, "test");
  assert.match(d.style, /background/);
  assert.doesNotMatch(build({ link: "x", css: "custom" }).style, /background/);
  assert.notEqual(
    build({ link: "x" }).key,
    build({ link: "x", label: "Other" }).key,
  );
  assert.deepEqual(
    Object.keys(validate("buy", { link: "course", label: "" }).errors),
    ["label"],
  );
  assert.throws(() => build({ link: "course", timer: "../bad" }));
});
