# Frontend Development Guidelines

## Tech Stack

- **React** with **TypeScript** — strict mode, no `any`
- **Vite** — dev server and build tooling
- **Tailwind CSS** — utility-first styling, no custom CSS unless absolutely necessary
- **shadcn/ui** + **Radix UI** — accessible, composable component primitives
- **Zod** — runtime schema validation for forms, API responses, and env vars
- **Zustand** — lightweight global state (avoid prop drilling, avoid Redux boilerplate)
- **Storybook** — every UI component must be viewable and testable in isolation

## Component-Driven Development (CDD)

Follow Atomic Design methodology. Build bottom-up, never top-down. Each layer has clear responsibilities:

### 1. Atoms
Smallest UI building blocks. A button, an input, a badge, an icon wrapper, a typography component. No business logic. No API calls. No state beyond controlled props. Each atom gets a Storybook story with all variant combinations.

### 2. Molecules
Compose 2-3 atoms into a functional unit. A search input (input + icon + button), a form field (label + input + error message), a card header (avatar + title + badge). Still no business logic — only UI composition and layout. Props in, rendered output out.

### 3. Organisms
Compose molecules into meaningful UI sections. A navigation bar, a data table with filters, a comment thread, a form with validation. Organisms may hold local UI state (open/closed, selected tab) but do NOT fetch data or manage global state directly.

### 4. State (Zustand stores)
Define global state slices separately from components. Each domain gets its own store file. Keep stores flat and minimal — derive computed values with selectors. Type every store with Zod schemas where the shape matters (e.g. user session, feature flags).

### 5. Queries (data fetching)
Use TanStack Query (React Query) or equivalent. All API calls live in dedicated query/mutation hooks, never inside components directly. Validate API responses with Zod schemas — never trust the backend shape at runtime. Colocate query keys with their hooks.

### 6. Hooks (composition layer)
Custom hooks wire together state + queries + business logic. A `useCheckout` hook composes the cart store, payment mutation, and validation. Components consume hooks, not raw stores or queries. This is where business logic lives — not in components, not in stores.

### 7. Pages
Compose organisms, connect them to hooks, handle routing params and layout. Pages are thin orchestrators — if a page file is growing past 100 lines, extract an organism or a hook. Pages handle loading/error/empty states via Suspense boundaries or conditional rendering.

## Development Workflow

- **Start from Storybook**: design and build atoms and molecules in isolation before wiring anything up
- **Validate early with Zod**: define your data shapes as Zod schemas first, then derive TypeScript types from them with `z.infer<>`
- **One component per file**, colocated with its types, story, and test
- **Never skip the layer**: don't put a fetch call in an atom, don't build a page without extracting organisms first
- **Zustand for client state, TanStack Query for server state** — keep these concerns separate
