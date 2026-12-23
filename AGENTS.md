# AGENTS.md

- Stack: React + Vite + TypeScript + Tailwind CSS v4 + Recharts (root, Task 1); Python 3.11+ + aiogram v3 + gspread (`bot/`, Task 2).
- Key dirs: `src/data/` (NovaSkill dataset & staffing math), `src/components/` (dashboard sections & modal), `bot/app/` (Telegram bot), `bot/tests/` (pytest suite), `.github/workflows/` (GitHub Pages deploy).
- Dev command: `npm run dev` (default port `5173`).
- Build / typecheck: `npx tsc --noEmit && npm run build`.
- Bot tests: `bot\.venv\Scripts\pytest bot\tests -v`.
- Deploy: push to `main` after review and enable GitHub Pages (`Source: GitHub Actions`); `vite.config.ts` uses `base: './'`.
- Language: Russian UI copy & docs (`sasha` skill); English code identifiers.
