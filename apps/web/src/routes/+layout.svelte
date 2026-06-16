<script lang="ts">
  import '../app.css';
  import CommandPalette from '$lib/components/CommandPalette.svelte';
  let { children } = $props();
</script>

<div class="app-container w-full min-h-screen bg-[var(--background)] text-[var(--foreground)] selection:bg-accent/20 font-sans flex flex-col transition-colors duration-300">
  <CommandPalette />
  
  <!-- Minimal Global Nav -->
  <nav class="h-14 border-b border-[var(--border)] flex items-center justify-between px-6 shrink-0 bg-[var(--background)]/50 backdrop-blur-md sticky top-0 z-50">
    <div class="flex items-center gap-8">
      <a href="/" class="font-semibold tracking-tight text-[var(--foreground)] flex items-center gap-2">
        <div class="w-4 h-4 bg-accent rounded-sm"></div>
        customizer-your-t-shirt
      </a>
      <div class="flex items-center gap-6 text-sm font-medium text-[var(--muted-foreground)]">
        <a href="/" class="hover:text-[var(--foreground)] transition-colors">Store</a>
        <a href="/3d" class="hover:text-[var(--foreground)] transition-colors">Studio</a>
        <a href="#" class="hover:text-[var(--foreground)] transition-colors">Community</a>
      </div>
    </div>
    <div class="flex items-center gap-4 text-sm font-medium">
      <kbd class="hidden md:block text-[10px] font-sans px-1.5 py-0.5 rounded bg-[var(--muted)] text-[var(--muted-foreground)] border border-[var(--border)]">⌘ K</kbd>
      <button class="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">Log in</button>
      <button class="bg-accent text-white px-4 py-1.5 rounded-full hover:opacity-90 transition-colors">Get Started</button>
    </div>
  </nav>

  <main class="flex-1 flex flex-col">
    {@render children()}
  </main>
</div>
