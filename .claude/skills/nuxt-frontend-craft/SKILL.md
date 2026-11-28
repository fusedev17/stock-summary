---
name: nuxt-frontend-craft
description: Use when building or restyling Nuxt (Vue) frontends with Tailwind CSS and Pinia: naming, Nuxt 4 structure, API service layer, plain-Tailwind UI, and modern layouts that don't look AI-generated.
---

# Nuxt Frontend Craft

Goal: code that a senior frontend dev would write by hand: consistent naming, a predictable Nuxt structure, components used the way they were designed, and a visual result with a clear point of view instead of the generic "AI landing page" look.

Team stack defaults: Nuxt 4 + TypeScript + Tailwind CSS v4 + Pinia, API calls written as separate service files using `$fetch`.

## 0. Read the project first (always)

Before writing anything, check and follow what already exists:
- `package.json` → Nuxt version (3 vs 4), Tailwind version, Pinia, VueUse, i18n.
- `nuxt.config.ts` → modules, `srcDir`, `css`, `components` config, `runtimeConfig`.
- `app/components/base/` → existing primitives to reuse before writing new ones.
- `app/assets/css/main.css` → `@theme` tokens, fonts, `@source`.
- `app/services/`, `app/stores/`, `app/plugins/` → how API calls and state are already done.
- 2–3 existing components/pages → naming, prop style.

The project's existing conventions win over this skill. Only apply these defaults where the project has none, and don't refactor unrelated code.

## 1. Structure (Nuxt 4 `app/` layout)

```
app/
  assets/css/main.css        # Tailwind + @theme tokens, the only global CSS
  components/
    base/                    # Small reusable primitives (BaseButton, BaseEmptyState)
    layout/                  # AppHeader, AppFooter, AppSidebar
    <feature>/               # asset/AssetTable.vue, quotation/QuotationApprovalCard.vue
  composables/               # useAssetFilters.ts, useQuotationApproval.ts
  layouts/                   # default.vue, dashboard.vue, auth.vue
  middleware/                # auth.global.ts, role.ts
  pages/                     # file-based routes only, keep pages thin
  plugins/                   # api.ts → provides $api ($fetch.create)
  services/                  # API calls only: asset.service.ts, quotation.service.ts
  stores/                    # Pinia: auth.ts (useAuthStore), asset.ts (useAssetStore)
  utils/                     # pure functions: formatCurrency.ts, formatThaiDate.ts
  app.vue / error.vue
server/
  api/                       # only if a BFF/proxy lives in Nuxt
shared/
  types/                     # types shared between app and server: asset.ts, quotation.ts
public/
```

Rules:
- **Group components by feature, not by type.** `components/asset/AssetTable.vue` beats `components/tables/Table1.vue`. Nuxt auto-import adds the folder prefix (`layout/AppHeader.vue` → `<LayoutAppHeader>`). Pick one naming style per project and stick with it.
- **Pages stay thin**: get data (store action or `useAsyncData` + service), lay out sections, pass props. Logic goes into composables/stores, markup chunks into components.
- A page over ~150 lines of template should be split into section components.
- Import shared types with `#shared/types/...`.
- If the project is Nuxt 3 without `app/`, use the same layout at the root.

## 2. Naming

| Thing | Convention | Example |
|---|---|---|
| Component file | PascalCase, at least 2 words | `AssetStatusBadge.vue` |
| Base/primitive | `Base` prefix | `BaseEmptyState.vue` |
| Single-instance layout parts | `App` prefix | `AppHeader.vue` |
| Page / route file | kebab-case | `pages/assets/[id]/edit.vue` |
| Composable | `use` + noun/verb, camelCase | `useAssetFilters.ts` |
| Service file / function | `<resource>.service.ts`, `use<Resource>Service` | `asset.service.ts`, `useAssetService` |
| Pinia store | file = resource, `use<Name>Store`, id = resource | `stores/asset.ts`, `useAssetStore`, `'asset'` |
| Store actions | `fetch*`, `create*`, `update*`, `remove*` | `fetchAssets` |
| Util | verb-first camelCase | `formatCurrency`, `toThaiDate` |
| Server route | resource + method suffix | `server/api/assets/[id].get.ts` |
| Boolean | `is/has/can/should` | `isLoading`, `canApprove` |
| Event handler | `on` + event / `handle` + action | `onSubmit`, `handleApprove` |
| Emits | past-tense intent | `emit('approved')`, `emit('update:modelValue')` |
| Types/interfaces | PascalCase, no `I` prefix | `Asset`, `AssetFilter`, `AssetPayload` |
| Constants | SCREAMING_SNAKE | `MAX_UPLOAD_SIZE` |

Avoid vague names: `data`, `item`, `info`, `res`, `handleClick`, `Component1`, `newList`, `temp`. Name things after the business domain (`pendingQuotations`, not `list2`).

## 3. Vue component style

- `<script setup lang="ts">` first, then `<template>`. Avoid `<style>` unless Tailwind can't do it.
- Typed props and emits:
  ```ts
  const props = withDefaults(defineProps<{ asset: Asset; compact?: boolean }>(), { compact: false })
  const emit = defineEmits<{ approved: [id: string] }>()
  ```
- Use `defineModel()` for v-model.
- Order inside script: imports → props/emits/model → stores/services/composables → state → computed → functions → watchers → lifecycle.
- Handle all states: loading (skeleton matching the final layout), empty (helpful message + action), error, and success. No blank screens.
- Never call `$fetch`/`fetch` directly in components or pages. Go through the service layer (section 4).

## 4. Data layer: API services + Pinia

Flow:
```
component/page → store action  OR  useAsyncData → service function → $api ($fetch instance)
```

**One shared fetch instance** in `app/plugins/api.ts` (already in this starter): base URL from `runtimeConfig.public.apiBase`, Bearer token from the auth store, 401 → reset + redirect to `/login`.

**Service files** (`app/services/<resource>.service.ts`): one file per backend resource, typed input/output, no UI or state logic:
```ts
import type { Asset, AssetFilter, AssetPayload } from '#shared/types/asset'

export function useAssetService() {
  const { $api } = useNuxtApp()
  return {
    list: (params?: AssetFilter) => $api<Asset[]>('/assets', { params }),
    getById: (id: string) => $api<Asset>(`/assets/${id}`),
    create: (body: AssetPayload) => $api<Asset>('/assets', { method: 'POST', body }),
    update: (id: string, body: Partial<AssetPayload>) => $api<Asset>(`/assets/${id}`, { method: 'PATCH', body }),
    remove: (id: string) => $api<void>(`/assets/${id}`, { method: 'DELETE' }),
  }
}
```
- Function names are CRUD verbs (`list`, `getById`, `create`, `update`, `remove`) or clear domain actions (`approve`, `submitForApproval`, `syncToSap`).
- Map backend shapes (snake_case, `{ data, meta }` envelopes) to frontend types inside the service, so the rest of the app never sees the raw API format.
- If the project already has its own pattern (a `useApi` composable, plain object exports, Axios), follow that instead.

**Pinia stores** (`app/stores/`): setup-store syntax, shared state, call services in actions:
```ts
export const useAssetStore = defineStore('asset', () => {
  const assetService = useAssetService()

  const assets = ref<Asset[]>([])
  const isLoading = ref(false)

  const activeAssets = computed(() => assets.value.filter(a => a.status === 'active'))

  async function fetchAssets(filter?: AssetFilter) {
    isLoading.value = true
    try { assets.value = await assetService.list(filter) }
    finally { isLoading.value = false }
  }

  function reset() {
    assets.value = []
  }

  return { assets, isLoading, activeAssets, fetchAssets, reset }
})
```
- In components: `const { assets, isLoading } = storeToRefs(assetStore)` for state/getters; call actions on the store directly.
- **Not everything goes in Pinia.** Use a store only for data shared across pages/components or that must survive navigation: auth user, roles/permissions, master data/lookups, persistent filters, cart. Page-only data uses `useAsyncData` + service:
  ```ts
  const assetService = useAssetService()
  const route = useRoute()
  const { data: asset, status, error, refresh } = await useAsyncData(
    `asset-${route.params.id}`,
    () => assetService.getById(route.params.id as string),
  )
  ```
- Use `useAsyncData` (not a store call in `onMounted`) when data must render on the server. To fill a store during SSR: `await useAsyncData('assets', () => assetStore.fetchAssets().then(() => true))`.
- Setup stores have no built-in `$reset`: add a `reset()` action and call it on logout for every per-user store.
- After create/update/remove: show feedback (toast/inline message), then update the store or `refresh()`.

## 5. UI components

No UI component library (no Nuxt UI). Everything is built with plain Tailwind.

- Build reusable primitives in `components/base/`: `BaseButton`, `BaseInput`, `BaseSelect`, `BaseModal`, `BaseBadge`, `BaseEmptyState`, `BaseSkeleton`. Check what exists before adding one.
- Variants via a typed props → class map (or `tailwind-variants` `tv()` if the project has it):
  ```ts
  const variantClass = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700',
    outline: 'border border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900',
    ghost: 'hover:bg-zinc-100 dark:hover:bg-zinc-800',
  } satisfies Record<'primary' | 'outline' | 'ghost', string>
  ```
- Pass through attrs/slots so primitives stay flexible (`v-bind="$attrs"`, default slot for content, `class` merges onto the root).
- Don't copy long class strings between pages; if the same 5+ classes appear twice, it's a primitive.
- For complex behavior (dialogs, dropdowns, comboboxes, focus trapping), use native elements first (`<dialog>`, `<details>`, `popover` attribute); only add a headless library (e.g. Reka UI) if native isn't enough, and say so.
- One icon set per project (e.g. Lucide via Iconify). Never use emoji as UI icons.
- One solid primary action per view; the rest outline/ghost/link.
- Accessible by default: real `<button>`/`<a>`, labels on inputs, visible focus ring (`focus-visible:ring-2`), `aria-label` on icon-only buttons.

## 6. Tailwind CSS conventions

- **Tokens live in `app/assets/css/main.css` with `@theme`**: fonts, brand colors, radius. Then use the token classes everywhere (`bg-brand-600`, `rounded-ui`, `font-sans`).
- Avoid arbitrary values (`w-[347px]`, `text-[#3b82f6]`) except for one-off art direction. Repeated arbitrary values mean a token is missing.
- Class order: layout → box → spacing → typography → color → effects → states → responsive (use `prettier-plugin-tailwindcss` if available).
- Long, repeated class strings → extract a component or use `tv()`, not `@apply` everywhere.
- Mobile-first: base classes for mobile, `md:`/`lg:` to add. Use `gap-*` instead of margins between siblings.
- Dark mode: pair every surface/text color with its `dark:` counterpart, or define semantic CSS variables in `@theme` and use those.

## 7. Making it NOT look AI-generated

AI-ish UI comes from defaulting to the safest average of every choice. Make deliberate choices instead.

**Avoid these tells:**
- Purple/blue/pink gradients, gradient text on headings, glowing blobs in the background.
- The template: centered hero → "Trusted by" logos → 3 identical feature cards with icons → pricing → CTA.
- `rounded-2xl shadow-lg` on every box; glassmorphism (`backdrop-blur bg-white/10`) everywhere.
- Emoji as icons, sparkle icons everywhere, icons in colored circles above every heading.
- Everything centered; every section the same height and padding.
- Copy like "Unlock the power of…", "Seamless", "Elevate your workflow", "Revolutionize". Use real, specific content (real field names, real numbers, real Thai text).
- Hover effects that scale/lift every card; animations on everything.
- The default font with no type scale thought.

**Do instead:**
1. **Pick one direction first** and write it in one line before coding (e.g. "calm data-dense enterprise tool, neutral grays, single deep-blue accent, 6px radius" or "editorial, big display type, lots of white space"). Every later choice should agree with it.
2. **One accent color**, used sparingly for primary actions and key data. Most of the UI is neutral.
3. **Typography does the work**: a clear scale (e.g. 12/14/16/20/28/40), strong weight contrast between headings and body, tight tracking on large Latin display text, comfortable line length (`max-w-prose`).
4. **Hierarchy through spacing and alignment**, not boxes. Borders/dividers and background shifts before shadows. Shadows only for things that float (menus, modals).
5. **Consistent radius** from one token. Smaller radius (4–8px) reads more crafted for tools.
6. **Left-aligned by default**; center only short, standalone content.
7. **Vary section rhythm**: different densities, widths and layouts between sections.
8. **Real details**: `tabular-nums` for data, right-aligned numeric columns, meaningful empty states, proper date/currency formatting, visible focus states.
9. **Motion with purpose**: 150–250ms transitions on state changes only; respect `motion-reduce:`.

## 8. Modern layout techniques

- **CSS Grid for page structure**, flex for one-dimensional rows. Asymmetric splits (7/5, 8/4 on `grid-cols-12`) look more designed than equal columns.
- **Container queries** (`@container` on parent, `@md:`/`@lg:` on children) so components adapt to their slot, not just the viewport.
- **Fluid type** with `clamp()` for display headings, then tokenize it.
- **Bento grids** only with genuinely different content per tile and varied spans, not as decoration.
- `min-h-dvh` instead of `h-screen`; `sticky top-0` headers/sidebars; `scroll-mt-*` for anchor offsets.
- `subgrid` to align card internals across a row.
- Dashboard pattern: collapsible sidebar + top bar + content; forms capped (`max-w-3xl`), tables full width.
- Logical properties (`ms-*`, `me-*`, `ps-*`) where i18n/RTL could matter.

## 9. Thai-language UI

- Use a Thai-designed font with good Latin pairing: IBM Plex Sans Thai (default in this starter), Noto Sans Thai, Anuphan, Sarabun, Bai Jamjuree.
- Thai needs more line-height (`leading-relaxed`, ~1.6–1.7 for body) because of marks above and below.
- No negative letter-spacing on Thai text.
- Thai has no spaces between words: test `truncate`/`line-clamp-*` with real strings and give labels enough width.
- Format dates/numbers with `Intl` (`th-TH`, Buddhist calendar when needed) in a util, not inline.

## 10. Before handing back

- [ ] Follows the project's existing conventions (naming, folders, API pattern).
- [ ] Names are domain-specific, no vague names.
- [ ] API calls go through `services/` (no `$fetch` in components); shared state in Pinia, page-only data not.
- [ ] Design tokens are in `@theme`, not scattered; repeated UI is a `Base*` primitive.
- [ ] Works in dark mode and at 375px, 768px, 1280px.
- [ ] Loading / empty / error states exist.
- [ ] None of the "AI tells" from section 7 slipped in; the one-line design direction is visible in the result.
- [ ] Keyboard focus visible, labels on inputs, color contrast OK.
- [ ] No new dependencies added without saying so.
