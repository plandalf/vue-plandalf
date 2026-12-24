export type Kind = "buy" | "inline" | "timer";
export type Fields = Record<string, string>;
export interface Settings {
  host?: string;
  mode?: "live" | "test";
  loadOnEveryPage?: boolean;
}
export interface Control {
  key: string;
  title: string;
  initial: string;
  choices?: Fields;
  help?: string;
}
export const note =
  "For Test, add your site’s address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.";
export const timerHelp = "Deadline timers need your shop’s own Plandalf host.";
export const names = {
  buy: "Plandalf Buy button",
  inline: "Plandalf inline Checkout",
  timer: "Plandalf Deadline timer",
};
export const descriptions = {
  buy: "Open a Checkout from a button.",
  inline: "Place a Checkout in the page.",
  timer: "Show how much time remains.",
};
const link = {
  key: "link",
  title: "Checkout link",
  initial: "",
  help: "Paste a Checkout link or enter its slug. Clear to remove.",
};
const timer = {
  key: "timer",
  title: "Timer slug",
  initial: "",
  help: timerHelp,
};
export const modes = {
  live: "Live",
  test: "Test",
};
const mode = {
  key: "mode",
  title: "Mode",
  initial: "",
  choices: {
    "": "Site default",
    ...modes,
  },
  help: note,
};
export const controls: Record<Kind, Control[]> = {
  buy: [
    link,
    {
      key: "label",
      title: "Button text",
      initial: "Buy now",
    },
    {
      key: "frame",
      title: "Opens as",
      initial: "modal",
      choices: {
        modal: "Centred box",
        slideout: "Panel from the side",
        bottom: "Sheet from the bottom",
        fullscreen: "Full screen",
      },
    },
    {
      key: "size",
      title: "Checkout size",
      initial: "standard",
      choices: {
        standard: "Standard",
        compact: "Compact",
        wide: "Wide",
        fullscreen: "Full screen",
      },
    },
    timer,
    {
      key: "align",
      title: "Alignment",
      initial: "left",
      choices: {
        left: "Left",
        center: "Centre",
        right: "Right",
      },
    },
    {
      key: "css",
      title: "CSS class",
      initial: "plandalf-buy",
      help: "The starter style is used until you enter your own class.",
    },
    mode,
  ],
  inline: [link, mode],
  timer: [
    timer,
    {
      key: "frame",
      title: "Shows as",
      initial: "inline",
      choices: {
        inline: "In the page",
        bar: "Floating bar",
        banner: "Strip at the top of the page",
      },
    },
  ],
};
export function settings(shop?: Settings | null) {
  const host = shop?.host ?? "admin.plandalf.dev",
    mode = shop?.mode ?? "live",
    everywhere = shop?.loadOnEveryPage ?? false;
  if (
    typeof host !== "string" ||
    host.length > 253 ||
    !/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+plandalf\.dev$/i.test(host)
  )
    throw Error(
      "Invalid Plandalf host. Enter a subdomain like shop.plandalf.dev.",
    );
  if (mode !== "live" && mode !== "test")
    throw Error("Invalid Mode. Choose Live or Test.");
  if (typeof everywhere !== "boolean")
    throw Error("Invalid Load on every page. Choose true or false.");
  return {
    host,
    mode,
    everywhere,
  };
}
export function read(kind: Kind, params: Fields, path = "") {
  const values: Fields = {};
  for (const { key, initial } of controls[kind]) {
    const value = params?.[path ? path + "." + key : key] ?? initial;
    values[key] = typeof value === "string" ? value : "";
  }
  return values;
}
function slug(value: string, link: boolean) {
  let s = value.replace(/&nbsp;/g, " ").trim();
  if (link && /^https?:\/\/[^/\s?#]+\/[^\s]*$/i.test(s)) {
    try {
      if (s.includes("\\") || /\/(?:\.{1,2}|%2e(?:%2e)?)(?:\/|$)/i.test(s))
        return "";
      const url = new URL(s);
      if (url.username || url.password) return "";
      s = url.pathname.split("/").filter(Boolean).pop() || "";
    } catch {
      return "";
    }
  }
  return /^[a-z0-9_-]+$/i.test(s) ? s : "";
}
export function validate(kind: Kind, input: Fields) {
  const data = read(kind, input),
    errors: Fields = {};
  if (kind === "buy" && input?.label == null) data.label = "";
  const primary = kind === "timer" ? "timer" : "link";
  if (!data[primary].trim())
    return {
      data: null,
      errors,
    };
  for (const { key, title, choices } of controls[kind]) {
    if (choices && !Object.prototype.hasOwnProperty.call(choices, data[key]))
      errors[key] =
        "Invalid " +
        title +
        ". Choose " +
        Object.values(choices).join(", ") +
        ".";
    if (key === "label" && !data.label.trim())
      errors.label = "Missing Button text. Enter Buy now or another label.";
    if (key === "link" || (key === "timer" && data.timer.trim())) {
      data[key] = slug(data[key], key === "link");
      if (!data[key])
        errors[key] =
          key === "link"
            ? "Invalid Checkout link. Paste a Checkout link or enter a slug like course."
            : "Invalid Timer slug. Enter a slug like spring.";
    }
  }
  if (data.timer !== undefined) data.timer = data.timer.trim();
  return {
    data,
    errors,
  };
}
export function checkElement(file: string, kind: Kind, input: Fields) {
  const { data, errors } = validate(kind, input ?? {});
  if (!data || Object.keys(errors).length)
    throw Error(
      file +
        ": " +
        (Object.values(errors)[0] ||
          (kind === "timer" ? "Missing Timer slug" : "Missing Checkout link")),
    );
  return data;
}
export function load(host: string) {
  const src = "https://" + host.toLowerCase() + "/js/plandalf-sdk.js";
  const existing = document.querySelector<HTMLScriptElement>('script[src$="/js/plandalf-sdk.js"]');
  if (existing) {
    if (existing.src !== src)
      console.warn("Use one Plandalf host per page. Reload to switch shops.");
    return;
  }
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.append(script);
}
export function shop(config?: Settings | null) {
  try {
    return settings(config);
  } catch (error) {
    console.error(String(error));
    return null;
  }
}
export function element(
  kind: Kind,
  props: Fields,
  config: ReturnType<typeof shop>,
  server: boolean,
) {
  if (!config) return null;
  const name = {
    buy: "BuyButton",
    inline: "InlineCheckout",
    timer: "DeadlineTimer",
  }[kind];
  try {
    const d = checkElement((props.file || "") + " " + name, kind, props);
    const css = d.css?.trim() || "plandalf-buy";
    const style =
      "float:none;width:auto" +
      (css === "plandalf-buy"
        ? ";background:#12645e;color:#fff;font:inherit;font-weight:600;border:0;border-radius:4px;padding:.7em 1.2em"
        : "");
    return {
      ...d,
      link: d.link,
      label: d.label,
      frame: d.frame,
      size: d.size,
      timer: d.timer,
      align: d.align,
      mode: d.mode || config.mode,
      css,
      style,
      key: JSON.stringify(d),
    };
  } catch (error) {
    if (server) throw error;
    console.error(String(error));
    return null;
  }
}
