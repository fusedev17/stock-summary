# Project notes for Claude

Stack: Nuxt 4 (`app/` directory) + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`) + Pinia.

- For any frontend work (components, pages, styling, naming, API/data layer), follow `.claude/skills/nuxt-frontend-craft/SKILL.md`.
- API calls: `app/services/<resource>.service.ts` using `useNuxtApp().$api` (defined in `app/plugins/api.ts`). Never call `$fetch` in components.
- Shared state: Pinia setup stores in `app/stores/`. Page-only data: `useAsyncData` + service.
- Design tokens (font, brand colors, radius): `app/assets/css/main.css` `@theme`.
- Shared types: `shared/types/`, imported as `#shared/types/...`.
- Commands: `npm run dev`, `npm run build`, `npm run typecheck`.
