# Plandalf for Vue 3

Setup guide with screenshots: https://plandalf.com/docs/frameworks/vue

Add a Buy button, inline Checkout or Deadline timer to Vue 3. Sellers need a [Plandalf account](https://plandalf.com). Free for your first $2k in sales.

The browser loads one asynchronous script from https://YOUR-ORG.plandalf.dev/js/plandalf-sdk.js when an element appears, or on every page if enabled. The script stays loaded across client navigation. No server requests to Plandalf or API keys are needed. Deadline timers need your shop’s own Plandalf host.

## Start a new app

Use Node 24. Replace YOUR-ORG with your shop name and the example slugs with your own.

```sh
npx create-vue@3 school --router --bare
cd school
npm install
npm install https://github.com/plandalf/vue-plandalf/releases/download/v1.0.0/vue-plandalf-1.0.0.tgz
```

In `src/main.js`, add `import Plandalf from 'vue-plandalf'` and put the following before app.mount:

```js
app.use(Plandalf, { host: 'YOUR-ORG.plandalf.dev', mode: 'test' })
```

Replace `src/App.vue` with:

```vue
<template>
  <BuyButton file="src/App.vue" link="course" label="Join" />
  <InlineCheckout file="src/App.vue" link="course" />
  <DeadlineTimer file="src/App.vue" timer="spring" />
</template>
```

Run `npm run dev`. Use `npm run build` to bundle. A client-only Vite build does not execute templates. For build validation, call `checkElement('src/App.vue BuyButton', 'buy', {link:'course', label:'Join'})` from vue-plandalf in vite.config.js for each shared config, or prerender the routes. For SSR, install the plugin separately on each createSSRApp before rendering and hydration.

## Nuxt 4

Choose [@plandalf/nuxt](https://github.com/plandalf/plandalf-nuxt) for Nuxt configuration, environment overrides and automatic imports. Choose vue-plandalf to share the Vue components with another app. Install only one. For vue-plandalf use the same release command in the Nuxt app. Create `app/plugins/plandalf.ts`:

```ts
import Plandalf from 'vue-plandalf'
export default defineNuxtPlugin(({ vueApp }) => {
  vueApp.use(Plandalf, { host: 'YOUR-ORG.plandalf.dev', mode: 'test' })
})
```

Use the template above inside a single main element in `app/app.vue`, updating file to app/app.vue. Run `npx nuxt generate`.

## Settings and options

Use one host per document. The default is admin.plandalf.dev. Enter only a subdomain of plandalf.dev. Mode defaults to live. Set `loadOnEveryPage: true` to include pages without elements. Check your [content security policy](https://plandalf.com/docs/help/troubleshooting#csp).

For Test, add your site’s address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.

- Checkout link (link) accepts an HTTP or HTTPS link or its final slug. Set mode to live or test, or omit it for the site default.
- Button text (label) defaults to Buy now. Opens as (frame) accepts modal, slideout, bottom or fullscreen. Checkout size (size) accepts standard, compact, wide or fullscreen. Alignment (align) accepts left, center or right. Use timer for an optional Timer slug. CSS class (css) defaults to plandalf-buy. The starter style is used until you enter your own class.
- Deadline timer takes a Timer slug (timer). Shows as (frame) accepts inline, bar or banner.
- Set file to the source path for build errors. Use conditional rendering to remove an element when its link is empty.

Remove the components, imports and settings above before running `npm uninstall vue-plandalf`. Rebuild with `npm run build`, replace the old output, clear cached pages and reload.

[Repository](https://github.com/plandalf/vue-plandalf) · MIT · Tested with Vue 3.5.48, Vue Router 5.7.6, Vite 8.4.6 and Nuxt 4.7.1 prerendering.
