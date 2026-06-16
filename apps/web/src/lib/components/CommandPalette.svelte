<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { accentColor, appMode } from '../stores/settings';
  import { Search } from '@lucide/svelte';

  let isOpen = false;
  let query = '';
  let selectedIndex = 0;

  const commands = [
    { id: 'nav-home', label: 'Go to Home', action: () => goto('/'), category: 'Navigation' },
    { id: 'nav-3d', label: 'Go to 3D View', action: () => goto('/3d'), category: 'Navigation' },
    { id: 'theme', label: 'Toggle Light/Dark Mode', action: () => toggleTheme(), category: 'Settings' },
    { id: 'blue', label: 'Highlight: Blue', action: () => accentColor.set('#3b82f6'), category: 'Settings' },
    { id: 'purple', label: 'Highlight: Purple', action: () => accentColor.set('#a855f7'), category: 'Settings' },
    { id: 'green', label: 'Highlight: Green', action: () => accentColor.set('#22c55e'), category: 'Settings' },
    { id: 'design', label: 'Switch to Design Mode', action: () => appMode.set('design'), category: 'Navigation' },
    { id: 'buy', label: 'Switch to Buy Mode', action: () => appMode.set('buy'), category: 'Navigation' },
    { id: 'nyc', label: 'Add "I Love NYC" Design', action: () => addNYCDesign(), category: 'Actions' },
  ];

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    isOpen = false;
  }

  $: filteredCommands = commands.filter(c => 
    c.label.toLowerCase().includes(query.toLowerCase()) || 
    c.category.toLowerCase().includes(query.toLowerCase())
  );

  function addNYCDesign() {
    // This will be implemented by dispatching an event to the customizer machine
    window.dispatchEvent(new CustomEvent('ADD_DESIGN_PRESET', { detail: 'nyc' }));
    isOpen = false;
  }

  function handleKeydown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      isOpen = !isOpen;
      if (isOpen) {
        query = '';
        selectedIndex = 0;
      }
    }

    if (!isOpen) return;

    if (e.key === 'Escape') {
      isOpen = false;
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % filteredCommands.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = (selectedIndex - 1 + filteredCommands.length) % filteredCommands.length;
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
        isOpen = false;
      }
    }
  }

  onMount(() => {
    // Check for saved theme
    if (localStorage.getItem('theme') === 'dark' || (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  });
</script>

{#if isOpen}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <div 
    class="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-[15vh] px-4"
    on:click|self={() => isOpen = false}
  >
    <div class="bg-[var(--background)] w-full max-w-xl rounded-xl shadow-2xl overflow-hidden border border-[var(--border)]">
      <div class="flex items-center px-4 py-3 border-b border-[var(--border)]">
        <Search class="w-5 h-5 text-[var(--muted-foreground)] mr-3" />
        <input
          bind:value={query}
          placeholder="Search commands... (Raycast style)"
          class="flex-1 bg-transparent outline-none text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]"
          autofocus
        />
        <kbd class="text-[10px] font-sans px-1.5 py-0.5 rounded bg-[var(--muted)] text-[var(--muted-foreground)] border border-[var(--border)]">ESC</kbd>
      </div>

      <div class="max-h-[60vh] overflow-y-auto p-2">
        {#if filteredCommands.length === 0}
          <div class="py-8 text-center text-[var(--muted-foreground)]">No results found</div>
        {/if}

        {#each filteredCommands as command, i}
          <!-- svelte-ignore a11y-click-events-have-key-events -->
          <div
            class="px-3 py-2.5 rounded-lg flex items-center justify-between cursor-pointer transition-colors
                   {i === selectedIndex ? 'bg-accent text-white' : 'hover:bg-[var(--muted)] text-[var(--foreground)]'}"
            on:click={() => {
              command.action();
              isOpen = false;
            }}
            on:mouseenter={() => selectedIndex = i}
          >
            <div class="flex flex-col">
              <span class="text-sm font-medium">{command.label}</span>
              <span class="text-[10px] {i === selectedIndex ? 'text-white/70' : 'text-[var(--muted-foreground)]'}">{command.category}</span>
            </div>
            {#if i === selectedIndex}
              <kbd class="text-[10px] font-sans px-1.5 py-0.5 rounded bg-white/20 border border-white/30 text-white">ENTER</kbd>
            {/if}
          </div>
        {/each}
      </div>

      <div class="px-4 py-2 bg-[var(--muted)] border-t border-[var(--border)] flex items-center justify-end">
        <span class="text-[10px] text-[var(--muted-foreground)]">customizer-your-t-shirt</span>
      </div>
    </div>
  </div>
{/if}

<style>
  /* Optional: Add some smooth transitions if needed */
</style>
