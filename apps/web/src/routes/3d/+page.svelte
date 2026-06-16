<script lang="ts">
  import { onMount } from 'svelte';
  import { Canvas } from '@threlte/core';
  import Scene from '$lib/components/3d/Scene.svelte';
  import { useMachine } from '@xstate/svelte';
  import { customizerMachine } from '$lib/stores/customizer.machine';
  import { accentColor, appMode } from '$lib/stores/settings';
  import { 
    MousePointer2, Move, Brush, Type, Image as ImageIcon, 
    Layers, Eye, EyeOff, Lock, Trash2, Plus, Download, Undo2, Redo2, ShoppingCart, X
  } from '@lucide/svelte';

  const { snapshot, send } = useMachine(customizerMachine);

  function handleColorChange(e: Event) {
    const target = e.target as HTMLInputElement;
    send({ type: 'CHANGE_COLOR', color: target.value });
  }

  function addDummyLayer(type: 'image' | 'text' | 'brush') {
    send({
      type: 'ADD_LAYER',
      layer: {
        type,
        content: type === 'text' ? 'NEW TEXT' : 'assets/dummy.png',
        visible: true,
        locked: false,
        opacity: 1,
        blendMode: 'normal',
        position: { x: 0, y: 0 },
        scale: 1,
        rotation: 0
      }
    });
  }

  onMount(() => {
    const handler = (e: any) => {
      if (e.detail === 'nyc') {
        send({ type: 'APPLY_PRESET', preset: 'nyc' });
      }
    };
    window.addEventListener('ADD_DESIGN_PRESET', handler);
    return () => window.removeEventListener('ADD_DESIGN_PRESET', handler);
  });
</script>

<div class="flex flex-1 h-[calc(100vh-3.5rem)] w-full overflow-hidden bg-[var(--background)] text-[var(--foreground)]">
  <!-- LEFT TOOLBAR (Tools) -->
  <aside class="w-16 border-r border-[var(--border)] flex flex-col items-center py-4 gap-4 bg-[var(--background)] shrink-0 z-10">
    <div class="flex flex-col gap-2 w-full px-2">
      <button 
        class="w-full aspect-square rounded-xl flex items-center justify-center transition-colors {$snapshot.context.activeTool === 'select' ? 'bg-accent text-white' : 'text-zinc-400 hover:text-[var(--foreground)] hover:bg-[var(--muted)]'}"
        onclick={() => send({ type: 'SELECT_TOOL', tool: 'select' })}
        title="Select (V)"
      >
        <MousePointer2 size={20} />
      </button>
      <button 
        class="w-full aspect-square rounded-xl flex items-center justify-center transition-colors {$snapshot.context.activeTool === 'move' ? 'bg-accent text-white' : 'text-zinc-400 hover:text-[var(--foreground)] hover:bg-[var(--muted)]'}"
        onclick={() => send({ type: 'SELECT_TOOL', tool: 'move' })}
        title="Move (M)"
      >
        <Move size={20} />
      </button>
      <button 
        class="w-full aspect-square rounded-xl flex items-center justify-center transition-colors {$snapshot.context.activeTool === 'brush' ? 'bg-accent text-white' : 'text-zinc-400 hover:text-[var(--foreground)] hover:bg-[var(--muted)]'}"
        onclick={() => send({ type: 'SELECT_TOOL', tool: 'brush' })}
        title="Brush (B)"
      >
        <Brush size={20} />
      </button>
      <button 
        class="w-full aspect-square rounded-xl flex items-center justify-center transition-colors {$snapshot.context.activeTool === 'text' ? 'bg-accent text-white' : 'text-zinc-400 hover:text-[var(--foreground)] hover:bg-[var(--muted)]'}"
        onclick={() => send({ type: 'SELECT_TOOL', tool: 'text' })}
        title="Text (T)"
      >
        <Type size={20} />
      </button>
      <button 
        class="w-full aspect-square rounded-xl flex items-center justify-center transition-colors {$snapshot.context.activeTool === 'image' ? 'bg-accent text-white' : 'text-zinc-400 hover:text-[var(--foreground)] hover:bg-[var(--muted)]'}"
        onclick={() => send({ type: 'SELECT_TOOL', tool: 'image' })}
        title="Image (I)"
      >
        <ImageIcon size={20} />
      </button>
    </div>

    <div class="mt-auto flex flex-col gap-2 w-full px-2">
      <div class="w-full aspect-square rounded-full border-2 border-[var(--border)] overflow-hidden relative cursor-pointer group">
        <input 
          type="color" 
          value={$snapshot.context.color} 
          onchange={handleColorChange}
          class="absolute inset-[-50%] w-[200%] h-[200%] cursor-pointer opacity-0"
        />
        <div class="w-full h-full" style="background-color: {$snapshot.context.color}"></div>
      </div>
    </div>
  </aside>

  <!-- CENTER STAGE (3D Canvas & Top Properties Bar) -->
  <div class="flex-1 flex flex-col relative">
    <!-- Properties Bar -->
    <header class="h-12 border-b border-[var(--border)] flex items-center px-4 justify-between bg-[var(--background)]/80 backdrop-blur-sm absolute top-0 left-0 right-0 z-10">
      <div class="flex items-center gap-4 text-xs font-medium text-[var(--muted-foreground)]">
        <span class="text-[var(--foreground)]">{$snapshot.context.activeTool.toUpperCase()} TOOL</span>
        {#if $snapshot.context.activeTool === 'brush'}
          <div class="flex items-center gap-2">
            <span>Size</span>
            <input type="range" min="1" max="100" value="10" class="w-24 accent-accent" />
          </div>
        {/if}
      </div>
      <div class="flex items-center gap-2">
        <button class="p-2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"><Undo2 size={16} /></button>
        <button class="p-2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"><Redo2 size={16} /></button>
        <button 
          class="ml-4 flex items-center gap-2 bg-accent text-white px-4 py-1.5 rounded-full text-xs font-bold hover:opacity-90" 
          onclick={() => send({ type: 'BUY' })}
        >
          <ShoppingCart size={14} />
          ORDER NOW
        </button>
      </div>
    </header>

    <!-- Canvas Container -->
    <div class="flex-1 w-full h-full bg-[var(--muted)] relative">
      <!-- Minimal Grid Background Overlay -->
      <div class="absolute inset-0 pointer-events-none opacity-20" style="background-image: radial-gradient(circle at center, var(--accent) 1px, transparent 1px); background-size: 32px 32px;"></div>
      
      <Canvas>
        <Scene color={$snapshot.context.color} layers={$snapshot.context.layers} />
      </Canvas>

      {#if $snapshot.matches('purchasing') || $appMode === 'buy'}
        <div class="absolute inset-0 bg-[var(--background)]/60 backdrop-blur-md z-20 flex flex-col items-center justify-center text-center p-8">
          <div class="max-w-md bg-[var(--background)] p-8 rounded-2xl shadow-xl border border-[var(--border)]">
            <h2 class="text-2xl font-bold mb-2">Ready to wear?</h2>
            <p class="text-[var(--muted-foreground)] mb-6">Your custom design is ready for production. High-quality cotton, printed in NYC.</p>
            <div class="flex flex-col gap-3">
              <button class="w-full bg-accent text-white py-3 rounded-xl font-bold text-lg hover:opacity-90 transition-all">Checkout - $29.00</button>
              <button class="w-full text-[var(--muted-foreground)] py-2 font-medium hover:text-[var(--foreground)]" onclick={() => { send({ type: 'CANCEL_BUY' }); appMode.set('design'); }}>Keep editing</button>
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>

  <!-- RIGHT TOOLBAR (Layers) -->
  <aside class="w-72 border-l border-[var(--border)] bg-[var(--background)] flex flex-col shrink-0 z-10">
    <div class="h-12 border-b border-[var(--border)] flex items-center px-4 justify-between">
      <div class="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
        <Layers size={16} />
        LAYERS
      </div>
      <div class="flex gap-1">
        <button class="p-1.5 text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] rounded-md" onclick={() => addDummyLayer('image')} title="New Image Layer"><ImageIcon size={14} /></button>
        <button class="p-1.5 text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] rounded-md" onclick={() => addDummyLayer('text')} title="New Text Layer"><Type size={14} /></button>
      </div>
    </div>

    <div class="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
      {#each [...$snapshot.context.layers].reverse() as layer (layer.id)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div 
          class="group flex items-center gap-2 p-2 rounded-lg cursor-pointer text-sm transition-colors {$snapshot.context.selectedLayerId === layer.id ? 'bg-[var(--muted)] text-[var(--foreground)] border border-[var(--border)]' : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)]'}"
          onclick={() => send({ type: 'SELECT_LAYER', id: layer.id })}
        >
          <button 
            class="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            onclick={(e) => { e.stopPropagation(); send({ type: 'TOGGLE_LAYER_VISIBILITY', id: layer.id }); }}
          >
            {#if layer.visible} <Eye size={14} /> {:else} <EyeOff size={14} /> {/if}
          </button>
          
          <div class="flex-1 truncate font-medium flex items-center gap-2">
            {#if layer.type === 'image'} <ImageIcon size={12} class="opacity-50" /> 
            {:else if layer.type === 'text'} <Type size={12} class="opacity-50" /> 
            {:else} <Brush size={12} class="opacity-50" /> {/if}
            {layer.content || `Layer ${layer.id.slice(0,4)}`}
          </div>

          <button 
            class="opacity-0 group-hover:opacity-100 text-[var(--muted-foreground)] hover:text-red-500 transition-all"
            onclick={(e) => { e.stopPropagation(); send({ type: 'DELETE_LAYER', id: layer.id }); }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      {:else}
        <div class="h-32 flex items-center justify-center text-xs text-[var(--muted-foreground)] font-medium border border-dashed border-[var(--border)] rounded-xl m-2">
          No layers yet
        </div>
      {/each}
    </div>

    <!-- Properties Panel (when a layer is selected) -->
    {#if $snapshot.context.selectedLayerId}
      {@const selectedLayer = $snapshot.context.layers.find(l => l.id === $snapshot.context.selectedLayerId)}
      {#if selectedLayer}
        <div class="h-64 border-t border-[var(--border)] p-4 flex flex-col gap-4 bg-[var(--muted)]/50">
          <div class="text-xs font-semibold tracking-wider text-[var(--muted-foreground)]">PROPERTIES</div>
          
          <div class="flex flex-col gap-1.5">
            <label class="text-xs text-[var(--muted-foreground)] flex justify-between">
              Opacity <span>{Math.round(selectedLayer.opacity * 100)}%</span>
            </label>
            <input 
              type="range" min="0" max="1" step="0.01" 
              value={selectedLayer.opacity} 
              oninput={(e) => send({ type: 'UPDATE_LAYER', id: selectedLayer.id, updates: { opacity: parseFloat(e.currentTarget.value) } })}
              class="w-full accent-accent" 
            />
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs text-[var(--muted-foreground)]">Blend Mode</label>
            <select 
              class="bg-[var(--background)] border border-[var(--border)] rounded-md text-sm p-1.5 text-[var(--foreground)] outline-none focus:ring-1 focus:ring-accent"
              value={selectedLayer.blendMode}
              onchange={(e) => send({ type: 'UPDATE_LAYER', id: selectedLayer.id, updates: { blendMode: e.currentTarget.value as any } })}
            >
              <option value="normal">Normal</option>
              <option value="multiply">Multiply</option>
              <option value="screen">Screen</option>
              <option value="overlay">Overlay</option>
            </select>
          </div>
        </div>
      {/if}
    {/if}
  </aside>
</div>
