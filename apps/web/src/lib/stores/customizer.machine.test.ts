import { describe, it, expect } from 'vitest';
import { createActor } from 'xstate';
import { customizerMachine } from './customizer.machine';

describe('customizerMachine', () => {
  it('should have initial context', () => {
    const actor = createActor(customizerMachine).start();
    const snapshot = actor.getSnapshot();

    expect(snapshot.context.color).toBe('#f4f4f5');
    expect(snapshot.context.activeTool).toBe('select');
    expect(snapshot.context.layers).toEqual([]);
    expect(snapshot.context.selectedLayerId).toBeNull();
  });

  it('should change color', () => {
    const actor = createActor(customizerMachine).start();
    actor.send({ type: 'CHANGE_COLOR', color: '#ff0000' });
    
    expect(actor.getSnapshot().context.color).toBe('#ff0000');
  });

  it('should select tool', () => {
    const actor = createActor(customizerMachine).start();
    actor.send({ type: 'SELECT_TOOL', tool: 'brush' });
    
    expect(actor.getSnapshot().context.activeTool).toBe('brush');
  });

  it('should add a layer', () => {
    const actor = createActor(customizerMachine).start();
    const newLayer = {
      type: 'text' as const,
      content: 'Hello World',
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal' as const,
      position: { x: 0, y: 0 },
      scale: 1,
      rotation: 0
    };

    actor.send({ type: 'ADD_LAYER', layer: newLayer });
    
    const snapshot = actor.getSnapshot();
    expect(snapshot.context.layers).toHaveLength(1);
    expect(snapshot.context.layers[0]).toMatchObject(newLayer);
    expect(snapshot.context.layers[0].id).toBeDefined();
  });

  it('should delete a layer', () => {
    const actor = createActor(customizerMachine).start();
    const newLayer = {
      type: 'text' as const,
      content: 'To be deleted',
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal' as const,
      position: { x: 0, y: 0 },
      scale: 1,
      rotation: 0
    };

    actor.send({ type: 'ADD_LAYER', layer: newLayer });
    const layerId = actor.getSnapshot().context.layers[0].id;

    actor.send({ type: 'DELETE_LAYER', id: layerId });
    expect(actor.getSnapshot().context.layers).toHaveLength(0);
  });

  it('should update a layer', () => {
    const actor = createActor(customizerMachine).start();
    actor.send({ 
      type: 'ADD_LAYER', 
      layer: {
        type: 'brush' as const,
        content: '',
        visible: true,
        locked: false,
        opacity: 1,
        blendMode: 'normal' as const,
        position: { x: 0, y: 0 },
        scale: 1,
        rotation: 0
      } 
    });
    const layerId = actor.getSnapshot().context.layers[0].id;

    actor.send({ type: 'UPDATE_LAYER', id: layerId, updates: { opacity: 0.5 } });
    expect(actor.getSnapshot().context.layers[0].opacity).toBe(0.5);
  });
});
