# Spec: 3D T-Shirt Customizer & Merch Store (5-Year Vision)

## Objective
Build a "money-making machine" platform that allows users to create, customize, and sell 3D T-shirt designs. It serves as a white-label customizer for the "40 Tea Industry" and features a full Merch Store. The core 3D Customizer acts as a "Photoshop in 3D," allowing deep artistic control (layering, blending modes, tools, decals) mapped 1:1 to real-world manufacturing constraints.

## Assumptions I'm Making
1. **Target Audience:** Both everyday consumers buying merch and artists/creators designing custom apparel.
2. **Manufacturing Pipeline:** The 3D coordinates, layers, and scale will eventually need to be exported into a format (like SVG or print-ready PDFs with UV maps) for real-world manufacturing. 
3. **Data Model:** We will use Convex for real-time multiplayer design syncing and user data.
4. **Performance:** The "Photoshop-like" tools require client-side performance. We will rely heavily on WebGL (Threlte/Three.js) shaders and textures for layering, rather than doing server-side image composition.
5. **Monetization:** The dummy frontend needs to show e-commerce flows (Cart, Checkout, Pricing, "Buy Now", "Sell My Design").

## Tech Stack
- **Monorepo:** pnpm workspaces + Turborepo
- **Frontend/Framework:** SvelteKit (Minimal, purely typed) + Tailwind CSS (v4)
- **3D Engine:** Threlte (Svelte React Three Fiber equivalent) + Three.js
- **State Management:** XState (Strict state machines for complex UI like layers and tools)
- **Domain Logic:** Effect.ts (Strict boundaries, error handling for DB calls)
- **Database/Realtime:** Convex
- **Linting:** Oxc (oxlint)

## Commands
- **Dev:** `turbo run dev`
- **Build:** `turbo run build`
- **Lint:** `turbo run lint`
- **Check (Types):** `turbo run check`

## Project Structure
```text
/apps/web/
├── src/
│   ├── routes/                → SvelteKit Pages (Storefront, Customizer, Auth)
│   │   ├── (storefront)/      → The Merch Store (Home, Product, Cart)
│   │   └── 3d/                → The Photoshop-like Customizer
│   ├── lib/
│   │   ├── components/
│   │   │   ├── 3d/            → Threlte Meshes, Shaders, Decals, Cameras
│   │   │   └── ui/            → DOM UI (Toolbars, Layer Panels, Modals)
│   │   ├── stores/            → XState machines (customizerMachine, layerMachine)
│   │   └── services/          → Effect.ts boundaries (ConvexClient, ExportService)
└── convex/                    → Backend schema and mutation/query functions
```

## Testing Strategy
- **Unit/Logic:** Vitest for Effect.ts domain logic and XState machine transitions.
- **Component:** `@testing-library/svelte` for UI components.
- **E2E:** Playwright for critical money-making flows (Store checkout, Design Save).

## Boundaries
- **Always:** Use XState for any UI state that has more than 3 boolean flags. Keep 3D logic decoupled from DOM logic.
- **Ask First:** Before ejecting from Threlte to raw Three.js imperative code. Before adding heavy client-side image processing libraries (e.g., Fabric.js or Canvas APIs if WebGL can do it faster).
- **Never:** Mutate the XState context directly (always send events). Never block the main thread during 3D texture loading.

## Immediate Milestones (Frontend Dummy Build-out)
1. **Storefront Routing:** Create a landing page displaying a gallery of dummy "Published" designs.
2. **Photoshop-like 3D Customizer UI:** 
   - Global Navigation.
   - Left Sidebar: Tools (Brush, Upload Image, Text, Move/Scale).
   - Right Sidebar: Layers (Reorder, Delete, Blending Modes).
   - Bottom/Top: Properties (Color picker, opacity slider).
3. **Advanced 3D Decal Mapping:** Implement Three.js `DecalGeometry` to allow images to wrap around the T-shirt geometry realistically.

## Success Criteria for Current Phase
- User can navigate from the Merch Store to the 3D Customizer.
- Customizer UI features complex "dummy" toolbars mimicking Photoshop (Layers, Tools).
- XState machine is updated to handle `LAYERS`, `ACTIVE_TOOL`, and `SELECTION`.
