# IDEAVA Architecture

## Directory Responsibilities

| Directory | Responsibility |
| --- | --- |
| `src/components/layout/` | Persistent application shell (header, main content area, footer) |
| `src/components/ui/` | Reusable, domain-agnostic UI primitives |
| `src/config/` | Centralized application metadata and runtime settings |
| `src/constants/` | Shared constants and route paths |
| `src/hooks/` | Reusable custom React hooks |
| `src/pages/` | Feature/route-level view components |
| `src/services/` | Persistence, storage, and API integration layers |
| `src/styles/` | Global styles and CSS design tokens |
| `src/types/` | Shared TypeScript interfaces and types |
| `src/utils/` | Pure, framework-independent helper functions |
| `public/` | Static assets served as-is |
| `docs/` | Architecture and phase documentation |

## Conventions

- Use the `@/` path alias for imports from `src/`.
- Expose folder public APIs through `index.ts` barrel files.
- Keep business logic and side effects out of presentational UI components.
- Organize future features cleanly inside `src/pages/` and `src/features/` as complexity grows.
