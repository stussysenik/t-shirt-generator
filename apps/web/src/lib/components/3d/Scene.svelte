<script lang="ts">
  import { T, useTask } from '@threlte/core';
  import { OrbitControls, Float, ContactShadows } from '@threlte/extras';
  import TShirt from './TShirt.svelte';
  import type { Layer } from '../../core/domain/models';

  export let color: string = '#f4f4f5';
  export let layers: typeof Layer.Type[] = [];
  
  let rotation = 0;

  useTask((delta) => {
    rotation += delta * 0.1; // Slower, more elegant rotation
  });
</script>

<T.PerspectiveCamera makeDefault position={[0, 0, 4]} fov={40}>
  <OrbitControls enableZoom={true} enablePan={false} autoRotate={false} />
</T.PerspectiveCamera>

<!-- Studio Lighting Setup -->
<T.AmbientLight intensity={0.4} />
<T.DirectionalLight position={[5, 5, 5]} intensity={1.2} castShadow color="#ffffff" />
<T.DirectionalLight position={[-5, 5, -5]} intensity={0.5} color="#e0e0ff" />
<T.PointLight position={[0, -2, 2]} intensity={0.3} color="#ffffff" />

<Float speed={1} rotationIntensity={0.1} floatIntensity={0.2}>
  <T.Group rotation.y={rotation}>
    <TShirt {color} {layers} />
  </T.Group>
</Float>

<!-- Soft subtle shadow -->
<ContactShadows scale={10} blur={3} far={10} opacity={0.6} position={[0, -1.8, 0]} color="#000000" />
