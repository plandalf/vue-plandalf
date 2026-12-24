import {
  defineComponent,
  h,
  inject,
  onMounted,
  onUpdated,
  type App,
  type InjectionKey,
} from "vue";
import {
  element,
  load,
  shop,
  type Settings,
  type Kind,
  type Fields,
} from "./options.js";
export {
  settings,
  checkElement,
  controls,
  validate,
  type Settings,
  type Fields,
  type Kind,
} from "./options.js";
const config: InjectionKey<ReturnType<typeof shop>> = Symbol("Plandalf");
function render(kind: Kind, props: object) {
  const value = inject(config, shop());
  let valid = false;
  const sync = () => {
    if (valid && value) load(value.host);
  };
  onMounted(sync);
  onUpdated(sync);
  return () => {
    const d = element(
      kind,
      props as Fields,
      value,
      typeof window === "undefined",
    );
    valid = !!d;
    if (!d) return null;
    if (kind === "timer")
      return h("div", {
        key: d.key,
        "data-plandalf-promo": d.timer,
        "data-plandalf-frame": d.frame,
      });
    if (kind === "inline")
      return h("div", {
        key: d.key,
        style: "margin:1em 0;isolation:isolate;width:100%",
        "data-plandalf-mount": d.link,
        "data-plandalf-mode": d.mode,
      });
    return h("div", { style: "margin:1em 0;text-align:" + d.align }, [
      h(
        "button",
        {
          type: "button",
          class: d.css,
          style: d.style,
          key: d.key,
          "data-plandalf-present": d.link,
          "data-plandalf-mode": d.mode,
          "data-plandalf-frame": d.frame,
          "data-plandalf-size": d.size,
          "data-plandalf-apply-promo": d.timer || undefined,
        },
        d.label,
      ),
    ]);
  };
}
const checkout = { link: String, mode: String, file: String };
export const BuyButton = defineComponent({
  name: "BuyButton",
  inheritAttrs: false,
  props: {
    ...checkout,
    label: { type: String, default: "Buy now" },
    css: String,
    align: String,
    frame: String,
    size: String,
    timer: String,
  },
  setup: (props) => render("buy", props),
});
export const InlineCheckout = defineComponent({
  name: "InlineCheckout",
  inheritAttrs: false,
  props: checkout,
  setup: (props) => render("inline", props),
});
export const DeadlineTimer = defineComponent({
  name: "DeadlineTimer",
  inheritAttrs: false,
  props: { file: String, timer: String, frame: String },
  setup: (props) => render("timer", props),
});
export default {
  install(app: App, options: Settings = {}) {
    const value = shop(options);
    app.provide(config, value);
    app.component("BuyButton", BuyButton);
    app.component("InlineCheckout", InlineCheckout);
    app.component("DeadlineTimer", DeadlineTimer);
    if (value?.everywhere) {
      // Wait for hydration, including apps with a functional root.
      const mount = app.mount.bind(app);
      app.mount = (...args) => {
        const root = mount(...args);
        load(value.host);
        return root;
      };
    }
  },
};
