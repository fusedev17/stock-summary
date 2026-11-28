# Nuxt Starter

Nuxt 4 + Tailwind CSS v4 + Pinia + TypeScript

## เริ่มต้น

```bash
npm install
cp .env.example .env
npm run dev
```

เปิด http://localhost:3000

## โครงสร้าง

```
app/
  assets/css/main.css     # Tailwind + design tokens (@theme)
  components/base/        # primitive ที่ใช้ซ้ำ
  components/layout/      # AppHeader ฯลฯ
  composables/
  layouts/
  middleware/
  pages/
  plugins/api.ts          # $api ($fetch.create) แนบ token + จัดการ 401
  services/               # ไฟล์เรียก API แยกตาม resource
  stores/                 # Pinia (auth.ts มีให้แล้ว)
  utils/
shared/types/             # type ที่ใช้ร่วมกัน (#shared/types/...)
server/api/               # ใช้เมื่อทำ BFF/proxy ใน Nuxt
.claude/skills/           # skill nuxt-frontend-craft สำหรับ Claude Code
CLAUDE.md                 # คำสั่งประจำโปรเจกต์สำหรับ Claude
```

## เพิ่ม resource ใหม่ (ตัวอย่าง asset)

1. `shared/types/asset.ts` กำหนด type
2. `app/services/asset.service.ts` สร้าง `useAssetService()`
3. ถ้าต้องใช้ข้อมูลร่วมกันหลายหน้า สร้าง `app/stores/asset.ts`
4. `app/pages/assets/index.vue` และ `app/components/asset/*`

รายละเอียดทั้งหมดอยู่ใน `.claude/skills/nuxt-frontend-craft/SKILL.md`
# stock-summary
# stock-summary
