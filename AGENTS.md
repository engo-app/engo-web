# AGENTS.md — Engo Web (`engo-web`)

## Stack & Commands

- React 19, Vite 8, TypeScript, Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide icons, Sonner toasts.
- State & Data: Redux Toolkit + RTK Query (`src/store/baseApi.ts`), React Router v7 (`src/router/index.tsx`), Zod.
- Dev: `npm run dev` | Build: `npm run build` | Lint: `npm run lint` | Format: `npm run format`.

## Folder Architecture (Feature-Based)

- `src/components/ui/` — Shared atomic UI primitives (shadcn: button, card, input, sonner...). No business logic.
- `src/components/layout/` — Shared page shells (`PublicLayout`, `WorkspaceLayout`, `AdminLayout`).
- `src/features/<feature>/` — Primary feature modules (e.g., `landing/`, `auth/`, `home/`, `sets/`, `grammar/`).
  - Put feature-specific UI pieces in `src/features/<feature>/components/` (move to `src/components/` only when reused by 2+ features).
  - Put RTK Query slices in `src/features/<feature>/<feature>Api.ts` injecting into `baseApi`.
- `src/router/index.tsx` — Route definitions connecting paths to feature pages.
- `src/store/` — Redux store & `baseApi.ts` (never call `fetch`/`axios` directly in components).
- `src/config/env.ts` — Read `VITE_*` env vars here only.

## UI & Design System

- Figma source of truth: file key `gLfn2uLhabzuylRUzXEcZo` (đủ 29 màn + 3 màn Auth phụ `02a–02c`; mỗi ticket Jira gắn link trực tiếp tới đúng Frame).
- Fonts: `Geist Variable` (`font-sans`) for body, `Bricolage Grotesque` (`font-heading`) for `engo.` logo & headings.
- Always build responsive for both Desktop (`1280px+`) and Mobile (`375px`), reuse `src/components/ui/` and `lucide-react`.

## Git & Code Quality

- Branch naming: `<type>/ENGO-<id>-<short-desc>` from `develop`. Never push directly to `develop` or `main`.
- Commits: Conventional Commits (`feat`, `fix`, `chore`, `refactor`, `style`, `docs`).
- Zero `any`, run `npm run lint` and `npm run build` cleanly before opening a PR into `develop`.

## Collaboration & Mentor Preferences

- **Mentor Mode:** Đóng vai Senior Tech Lead / Mentor hướng dẫn từng bước và review code; **tuyệt đối không tự sửa code** trong `engo-web` hay `engo-api` trừ khi user yêu cầu rõ.
- **Git:** Không xóa nhánh feature sau khi merge PR (giữ lại làm lịch sử học tập).
- **Jira:** Project `ENGO` (`lacminh161.atlassian.net`) — không tự ý đổi trạng thái, assignee hay sửa ticket trừ khi user yêu cầu.
- **Design Sources:**
  - UI Figma: file key `gLfn2uLhabzuylRUzXEcZo` (29 màn + 3 màn Auth phụ `02a–02c`).
  - ERD chuẩn: workspace Eraser `MUdybPVql9tEfaJr1iBc` (và `docs/eraser/02_erd_mvp_core.eraser` nếu có trong workspace).
  - Tài liệu chuẩn dự án: `docs/01..06_Engo_*.pdf` (Tổng quan, Kiến trúc, Design System, Scrum/Jira, Git/CI-CD, Quy chuẩn Code) — đọc khi cần tra cứu sâu.
