import { setup, assign, fromPromise } from 'xstate';
import { Effect } from 'effect';
import type { Layer } from '../core/domain/models';
import { DesignRepository } from '../core/ports/DesignRepository';
import { DummyDesignRepositoryLive } from '../core/adapters/ConvexDesignRepository';

export type ToolType = 'select' | 'move' | 'brush' | 'text' | 'image';

export interface CustomizerContext {
  color: string;
  activeTool: ToolType;
  selectedLayerId: string | null;
  layers: typeof Layer.Type[];
}

export type CustomizerEvent =
  | { type: 'CHANGE_COLOR'; color: string }
  | { type: 'SELECT_TOOL'; tool: ToolType }
  | { type: 'ADD_LAYER'; layer: Omit<typeof Layer.Type, 'id'> }
  | { type: 'SELECT_LAYER'; id: string | null }
  | { type: 'TOGGLE_LAYER_VISIBILITY'; id: string }
  | { type: 'DELETE_LAYER'; id: string }
  | { type: 'UPDATE_LAYER'; id: string; updates: Partial<typeof Layer.Type> }
  | { type: 'APPLY_PRESET'; preset: 'nyc' | 'none' }
  | { type: 'SAVE' }
  | { type: 'BUY' }
  | { type: 'CANCEL_BUY' };

export const customizerMachine = setup({
  types: {
    context: {} as CustomizerContext,
    events: {} as CustomizerEvent
  },
  actions: {
    setColor: assign({ color: ({ event }) => (event as any).color }),
    setTool: assign({ activeTool: ({ event }) => (event as any).tool }),
    addLayer: assign({
      layers: ({ context, event }) => {
        const newLayer = { ...(event as any).layer, id: crypto.randomUUID() };
        return [...context.layers, newLayer];
      },
      selectedLayerId: ({ context }) => context.selectedLayerId
    }),
    selectLayer: assign({ selectedLayerId: ({ event }) => (event as any).id }),
    toggleLayerVisibility: assign({
      layers: ({ context, event }) => context.layers.map(l => 
        l.id === (event as any).id ? { ...l, visible: !l.visible } : l
      )
    }),
    deleteLayer: assign({
      layers: ({ context, event }) => context.layers.filter(l => l.id !== (event as any).id),
      selectedLayerId: ({ context, event }) => context.selectedLayerId === (event as any).id ? null : context.selectedLayerId
    }),
    updateLayer: assign({
      layers: ({ context, event }) => context.layers.map(l => 
        l.id === (event as any).id ? { ...l, ...(event as any).updates } : l
      )
    }),
    applyPreset: assign({
      layers: ({ event }) => {
        if ((event as any).preset === 'nyc') {
          return [
            {
              id: crypto.randomUUID(),
              type: 'text',
              content: 'I ❤️ NYC',
              visible: true,
              locked: false,
              opacity: 1,
              blendMode: 'normal',
              position: { x: 0, y: 0 },
              scale: 1,
              rotation: 0
            }
          ];
        }
        return [];
      }
    })
  },
  actors: {
    saveEffect: fromPromise(async ({ input }: { input: CustomizerContext }) => {
      // 1. Map UI Context to Domain Model
      const designPayload = {
        title: "My Custom Design",
        price: 29.99,
        color: input.color,
        layers: input.layers,
        status: "draft" as const
      };

      // 2. Build the functional effect using the repository port
      const saveProgram = Effect.gen(function* () {
        const repo = yield* DesignRepository;
        const id = yield* repo.save(designPayload);
        yield* Effect.log(`Successfully saved design with ID: ${id}`);
        return id;
      });

      // 3. Provide the specific implementation (adapter)
      const runnable = Effect.provide(saveProgram, DummyDesignRepositoryLive);

      // 4. Execute
      return await Effect.runPromise(runnable);
    })
  }
}).createMachine({
  id: 'customizer',
  initial: 'idle',
  context: {
    color: '#ffffff',
    activeTool: 'select',
    selectedLayerId: null,
    layers: []
  },
  states: {
    idle: {
      on: {
        CHANGE_COLOR: { actions: 'setColor' },
        SELECT_TOOL: { actions: 'setTool' },
        ADD_LAYER: { actions: 'addLayer' },
        SELECT_LAYER: { actions: 'selectLayer' },
        TOGGLE_LAYER_VISIBILITY: { actions: 'toggleLayerVisibility' },
        DELETE_LAYER: { actions: 'deleteLayer' },
        UPDATE_LAYER: { actions: 'updateLayer' },
        APPLY_PRESET: { actions: 'applyPreset' },
        SAVE: { target: 'saving' },
        BUY: { target: 'purchasing' }
      }
    },
    purchasing: {
      on: {
        CANCEL_BUY: { target: 'idle' }
      }
    },
    saving: {
      invoke: {
        id: 'saveDesign',
        src: 'saveEffect',
        input: ({ context }) => context,
        onDone: { target: 'idle' },
        onError: { target: 'error' }
      }
    },
    error: {
      on: {
        SAVE: { target: 'idle' }
      }
    }
  }
});
