# путь
  /  (Vite base: /)

# запуск фронта
  cd maydi_studio
  npm install
  cp .env.example .env
  npm run dev
  # → http://localhost:5174/

# админка проектов + заявки
  /admin
  пароль: ADMIN_PASSWORD в backend-roaster/.env (не VITE_*)
  проекты и заявки → SQLite (data/mimora.db)
  медиа → data/uploads

# запуск ток фронт без ии
  npm install && npm run dev

# запуск бэки
  cd maydi_studio/backend-roaster
  python3 -m venv .venv
  source .venv/bin/activate
  pip install -r requirements.txt
  cp .env.example .env
  # задай свои ADMIN_PASSWORD и ADMIN_SESSION_SECRET (пустой или «mimora» пароль выключает вход)
  uvicorn app.main:app --reload --port 8000


# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
