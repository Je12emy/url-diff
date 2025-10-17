# Tech Context: URL Diff Tool

## 1. Core Technologies

- **Framework:** [TanStack Start](https://tanstack.com/start) - A modern, type-safe, and feature-rich metaframework for React.
- **Language:** [TypeScript](https://www.typescriptlang.org/) - For static typing and improved developer experience.
- **UI Library:** [React](https://react.dev/) - For building the user interface.
- **Build Tool:** [Vite](https://vitejs.dev/) - Provides a fast development server and optimized builds.

## 2. Development Environment

- **Package Manager:** [pnpm](https://pnpm.io/) - As indicated by the `pnpm-lock.yaml` file. All commands should be run using `pnpm`.
- **Code Quality:** [Biome](https://biomejs.dev/) - For linting and formatting, configured via `biome.json`.

## 3. Key Libraries & Dependencies

- **UI Components:** [shadcn/ui](https://ui.shadcn.com/) - The project appears to be set up with `shadcn/ui` for styled, reusable components (e.g., Input, Button, Table). We will use these to build the interface.
- **Diffing:** We will install and use the `diff` library (specifically, the `diff-match-patch` or a similar well-maintained package) to generate the visual comparison of URL paths.

## 4. Project Structure

The project follows the standard TanStack Start file-based routing structure:

- Routes are defined in the `src/routes/` directory.
- The main page for this application will be `src/routes/index.tsx`.
- Reusable components will be placed in the `src/components/` directory.
- Core application logic (e.g., the diffing utility) can be placed in `src/lib/`.
