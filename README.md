# 3D T-Shirt Studio

A "Photoshop in 3D" for custom apparel — design, layer, and order T-shirts with real-time 3D preview. Built as a white-label platform for the **40 Tea Industry** merch store and beyond.

---

## 1-Minute Read

Open the studio, pick a shirt color, add text or image layers, tweak opacity and blend modes on a live 3D model, then hit **Order Now**. That's the whole loop.

The storefront shows a curated gallery of published designs. Click any product to jump straight into the 3D customizer, make it yours, and check out.

**Try it locally:**
```sh
pnpm install
pnpm dev
```
Open `http://localhost:5173` → storefront. Hit **Open Studio** → 3D customizer.

---

## 10-Minute Read

### What it does

| Area | Details |
|------|---------|
| **Merch Storefront** | `/` — product gallery, "Trending Blanks" grid, quick-add to cart |
| **3D Customizer** | `/3d` — Photoshop-like UI with live WebGL preview |
| **Left toolbar** | Select · Move · Brush · Text · Image tools |
| **Right panel** | Layer stack (reorder, show/hide, delete), per-layer Properties (opacity, blend mode) |
| **3D Canvas** | Rotating T-shirt mesh built with Threlte/Three.js, studio lighting, contact shadows |
| **Order flow** | "Order Now" triggers a checkout overlay (currently dummy) |

### Architecture

```
apps/web/
├── src/routes/
│   ├── +page.svelte          → Storefront (Effect.ts repo, dummy products)
│   └── 3d/+page.svelte       → Full-screen customizer
├── src/lib/
│   ├── components/
│   │   ├── 3d/Scene.svelte   → Threlte canvas, lighting, orbit controls
│   │   ├── 3d/TShirt.svelte  → Three.js mesh + layer rendering
│   │   └── ui/               → DOM toolbars, panels, command palette
│   ├── stores/
│   │   └── customizer.machine.ts  → XState v5 machine (tools, layers, color, purchase flow)
│   └── core/
│       ├── domain/models.ts  → Effect Schema types (Design, Layer)
│       ├── ports/            → Abstract repository interfaces
│       └── adapters/         → Convex / dummy implementations
└── convex/                   → Backend schema + query/mutation functions
```

### State machine

The customizer runs on a strict **XState v5** machine. Every interaction is an event — no direct context mutation. States: `designing → purchasing → confirmed`. The machine owns: `activeTool`, `color`, `layers[]`, `selectedLayerId`.

### Domain layer

**Effect.ts** wraps all I/O boundaries. `DesignRepository` is a port; `DummyDesignRepositoryLive` is the current adapter (returns seeded designs). Swapping in a live Convex adapter requires only updating the `provide()` call — the storefront page doesn't change.

### 3D rendering

- **Threlte** (`@threlte/core`, `@threlte/extras`) manages the render loop and declarative scene graph inside Svelte.
- The T-shirt is three `THREE.CylinderGeometry` primitives (body + two sleeves) + a torus neck ring.
- Text layers use `@threlte/extras` `<Text>` (troika-three-text under the hood).
- Image layers render as colored placeholder planes — full `DecalGeometry` wrapping is the next milestone.

### Commands

```sh
pnpm dev          # starts web + Convex dev server (via Turborepo)
pnpm build        # production build
pnpm lint         # oxlint
pnpm check        # svelte-check + TypeScript
```

---

## Deep Dive

### Tech stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | **SvelteKit 2** | Minimal bundle, file-based routing, SSR by default |
| 3D | **Threlte + Three.js** | Declarative scene graph in Svelte, tree-shaken Three.js |
| State | **XState v5** | Formal state machines prevent impossible UI states |
| Domain / FP | **Effect.ts** | Typed errors, dependency injection, composable async pipelines |
| DB / Realtime | **Convex** | Reactive queries, schema-first, zero-infra deployment |
| Styling | **Tailwind CSS v4** | CSS-first config, no PostCSS config file needed |
| Monorepo | **Turborepo + pnpm workspaces** | Caches build artifacts, parallel task execution |
| Linting | **oxlint** | 50–100× faster than ESLint, zero config |

### Roadmap

1. **Phase 1 — Current:** Dummy storefront + Photoshop-like customizer UI. XState machine, Effect.ts domain layer, basic Threlte 3D mesh.
2. **Phase 2:** `DecalGeometry` for realistic image wrapping on the shirt surface. Drag-to-reposition layers on the 3D model.
3. **Phase 3:** Live Convex backend. Real-time multiplayer design sessions. Design saving + publishing.
4. **Phase 4:** Stripe checkout. Print-on-demand integration. UV-mapped SVG/PDF export for manufacturers.
5. **Phase 5:** White-label config — brand theming, custom domain, per-tenant product catalogue.

### Design principles

- **3D ↔ DOM decoupled:** Threlte components live in `components/3d/`, DOM UI in `components/ui/`. They communicate only through the XState machine — no direct refs crossing the boundary.
- **Never block the main thread:** Texture loads are async; heavy geometry is instantiated once and reused across re-renders.
- **XState for anything with >3 boolean flags:** No ad-hoc `isLoading && isOpen && !isError` sprawl.
- **Effect.ts at every I/O boundary:** Convex calls, export service, auth — all wrapped in `Effect` so errors are typed and layers are swappable.

### Testing strategy

| Type | Tool | Covers |
|------|------|--------|
| Unit | Vitest | Effect.ts domain logic, XState machine transitions |
| Component | @testing-library/svelte | UI components in isolation |
| E2E | Playwright | Critical paths: store → customizer → checkout |

### Project conventions

- Routes follow SvelteKit group layout convention: `(storefront)/` for the store, `3d/` for the customizer.
- All colors are CSS custom properties (`--foreground`, `--background`, `--accent`, `--muted`) — one place to theme the whole app.
- Accent color is user-configurable at runtime via the `accentColor` writable store.
