<script lang="ts">
  import { T } from '@threlte/core';
  import { Text } from '@threlte/extras';
  import * as THREE from 'three';
  import type { Layer } from '../../core/domain/models';

  export let color: string = '#ffffff';
  export let layers: typeof Layer.Type[] = [];

  // Refined essentialist T-Shirt proportions - more like a tee
  const bodyGeometry = new THREE.CylinderGeometry(0.75, 0.75, 2.0, 32);
  const sleeveGeometry = new THREE.CylinderGeometry(0.25, 0.3, 0.6, 16);
  const neckGeometry = new THREE.TorusGeometry(0.35, 0.05, 16, 32);
</script>

<T.Group>
  <!-- Main Body -->
  <T.Mesh geometry={bodyGeometry} castShadow receiveShadow>
    <T.MeshStandardMaterial {color} roughness={0.95} metalness={0.05} />
  </T.Mesh>

  <!-- Neck Line -->
  <T.Mesh geometry={neckGeometry} position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
    <T.MeshStandardMaterial color={color} roughness={0.9} />
  </T.Mesh>

  <!-- Left Sleeve -->
  <T.Mesh geometry={sleeveGeometry} position={[-0.9, 0.7, 0]} rotation={[0, 0, Math.PI / 3]} castShadow receiveShadow>
    <T.MeshStandardMaterial {color} roughness={0.95} metalness={0.05} />
  </T.Mesh>

  <!-- Right Sleeve -->
  <T.Mesh geometry={sleeveGeometry} position={[0.9, 0.7, 0]} rotation={[0, 0, -Math.PI / 3]} castShadow receiveShadow>
    <T.MeshStandardMaterial {color} roughness={0.95} metalness={0.05} />
  </T.Mesh>

  <!-- Layers Rendering -->
  {#each layers as layer, i (layer.id)}
    {#if layer.visible}
      <T.Group 
        position={[layer.position.x, 0.2 + (i * 0.01), 0.755]} 
        scale={layer.scale}
        rotation={[0, 0, layer.rotation]}
      >
        {#if layer.type === 'text'}
          <Text
            text={layer.content}
            fontSize={0.2}
            color="#000000"
            anchorX="center"
            anchorY="middle"
            opacity={layer.opacity}
            font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
          />
        {:else if layer.type === 'image'}
          <T.Mesh>
            <T.PlaneGeometry args={[0.5, 0.5]} />
            <T.MeshBasicMaterial color="#3b82f6" transparent opacity={layer.opacity} side={THREE.DoubleSide} />
          </T.Mesh>
        {:else}
          <T.Mesh>
            <T.CircleGeometry args={[0.3, 32]} />
            <T.MeshBasicMaterial color="#ef4444" transparent opacity={layer.opacity} side={THREE.DoubleSide} />
          </T.Mesh>
        {/if}
      </T.Group>
    {/if}
  {/each}
</T.Group>
