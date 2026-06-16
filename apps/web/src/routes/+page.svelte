<script lang="ts">
  import { ShoppingBag, ArrowRight } from '@lucide/svelte';
  import { Effect } from 'effect';
  import { DesignRepository } from '$lib/core/ports/DesignRepository';
  import { DummyDesignRepositoryLive } from '$lib/core/adapters/ConvexDesignRepository';
  import { onMount } from 'svelte';
  import type { Design } from '$lib/core/domain/models';

  let products: typeof Design.Type[] = $state([]);
  let loading = $state(true);

  onMount(async () => {
    // Controller layer: Fetching from the domain repository (ActiveRecord style)
    const fetchProgram = Effect.gen(function* () {
      const repo = yield* DesignRepository;
      return yield* repo.listPublished();
    });

    const runnable = Effect.provide(fetchProgram, DummyDesignRepositoryLive);
    
    // Fallback dummies if empty (since dummy repo currently returns [])
    const fetched = await Effect.runPromise(runnable);
    if (fetched.length === 0) {
      products = [
        { id: '1', title: 'Essential Blank', price: 24.00, color: '#f4f4f5', status: 'published', layers: [] },
        { id: '2', title: 'Midnight Heavy', price: 28.00, color: '#18181b', status: 'published', layers: [] },
        { id: '3', title: 'Washed Olive', price: 26.00, color: '#4d533c', status: 'published', layers: [] }
      ];
    } else {
      products = [...fetched];
    }
    loading = false;
  });
</script>

<div class="flex-1 w-full max-w-7xl mx-auto px-6 py-12 md:py-24 flex flex-col gap-16 text-[var(--foreground)]">
  <!-- Hero Section -->
  <section class="flex flex-col gap-6 max-w-2xl">
    <h1 class="text-5xl md:text-7xl font-bold tracking-tighter text-[var(--foreground)] leading-[1.1]">
      The essential<br/><span class="text-accent">canvas.</span>
    </h1>
    <p class="text-lg text-[var(--muted-foreground)] max-w-md leading-relaxed">
      Premium weight. Perfectly draped. Design your own in the 3D studio or shop the curated collection.
    </p>
    <div class="flex items-center gap-4 mt-4">
      <a href="/3d" class="bg-accent text-white px-6 py-3 rounded-full font-semibold hover:opacity-90 transition-colors flex items-center gap-2">
        Open Studio <ArrowRight size={18} />
      </a>
      <button class="bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] px-6 py-3 rounded-full font-semibold hover:bg-[var(--muted)] transition-colors">
        Read the Story
      </button>
    </div>
  </section>

  <!-- Product Grid -->
  <section class="flex flex-col gap-8">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-semibold tracking-tight text-[var(--foreground)]">Trending Blanks</h2>
      <button class="text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">View all</button>
    </div>

    {#if loading}
      <div class="h-64 flex items-center justify-center text-[var(--muted-foreground)]">Loading collection...</div>
    {:else}
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
        {#each products as product}
          <a href="/3d" class="group flex flex-col gap-4 cursor-pointer">
            <div class="aspect-[4/5] bg-[var(--muted)] rounded-2xl relative overflow-hidden flex items-center justify-center transition-all group-hover:bg-[var(--background)] group-hover:border group-hover:border-[var(--border)]">
              <!-- Realistic 2D T-Shirt SVG -->
              <svg viewBox="0 0 100 100" class="w-48 h-48 drop-shadow-2xl transition-transform duration-500 group-hover:scale-105" style="color: {product.color};">
                <path 
                  fill="currentColor"
                  d="M20,20 L30,15 C35,12 40,10 50,10 C60,10 65,12 70,15 L80,20 L100,30 L90,50 L80,45 L80,90 L20,90 L20,45 L10,50 L0,30 Z"
                  stroke="rgba(0,0,0,0.05)"
                  stroke-width="0.5"
                />
              </svg>
              
              <!-- Quick Add Button -->
              <button class="absolute bottom-4 right-4 w-10 h-10 bg-[var(--background)] shadow-md border border-[var(--border)] rounded-full flex items-center justify-center opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all hover:bg-accent hover:text-white text-[var(--foreground)]">
                <ShoppingBag size={18} />
              </button>
            </div>
            <div class="flex items-center justify-between px-1">
              <span class="font-medium text-[var(--foreground)]">{product.title}</span>
              <span class="text-[var(--muted-foreground)]">${product.price.toFixed(2)}</span>
            </div>
          </a>
        {/each}
      </div>
    {/if}
  </section>
</div>
