import { JSDOM } from "jsdom";
import assert from "node:assert/strict";
const dom = new JSDOM('<div id="app"></div>', { url: "http://localhost" });
globalThis.window = dom.window;
for (const k of [
  "history",
  "location",
  "Element",
  "Node",
  "SVGElement",
  "document",
])
  globalThis[k] = window[k];
const { createSSRApp, h, ref, nextTick } = await import("vue");
const { createRouter, createMemoryHistory, RouterView } =
  await import("vue-router");
const {
  default: plugin,
  BuyButton,
  InlineCheckout,
  DeadlineTimer,
} = await import("vue-plandalf");
const link = ref("one");
const routes = Object.entries({
  buy: BuyButton,
  inline: InlineCheckout,
  timer: DeadlineTimer,
  plain: null,
}).map(([name, component]) => ({
  path: "/" + name,
  component: {
    render: () =>
      component
        ? h(component, { link: link.value, label: "<img>", timer: "spring" })
        : h("p", "plain"),
  },
}));
const history = createMemoryHistory();
history.push("/plain");
const router = createRouter({ history, routes });
const app = createSSRApp(() => h(RouterView))
  .use(plugin, {
    mode: "test",
    host: "shop.plandalf.dev",
    loadOnEveryPage: !!process.argv[2],
  })
  .use(router);
await router.isReady();
document.querySelector("#app").innerHTML = "<p>plain</p>";
app.mount("#app");
assert.equal(document.scripts.length, Number(!!process.argv[2]));
for (let i = 0; i < 2; i++)
  for (const [page, key] of Object.entries({
    buy: "present",
    inline: "mount",
    timer: "promo",
    plain: "",
  })) {
    await router.push("/" + page);
    await nextTick();
    assert.equal(document.scripts.length, 1);
    assert.equal(
      document.scripts[0].src,
      "https://shop.plandalf.dev/js/plandalf-sdk.js",
    );
    if (!key) continue;
    const find = () => document.querySelector("[data-plandalf-" + key + "]");
    const el = find();
    assert.ok(el);
    if (page === "buy") {
      assert.equal(el.textContent, "<img>");
      assert.ok(!document.querySelector("img"));
    }
    if (page !== "timer") {
      link.value += "x";
      await nextTick();
      assert.notEqual(find(), el);
      assert.equal(find().dataset.plandalfMode, "test");
    }
  }
app.unmount();
console.log("client passed");
