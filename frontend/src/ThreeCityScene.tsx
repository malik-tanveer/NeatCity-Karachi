import { useEffect, useRef } from 'react';

export function ThreeCityScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let cleanup = () => {};

    void import('three').then((THREE) => {
      if (cancelled) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
        });
      } catch {
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0xddebdc, 0.018);

      const camera = new THREE.PerspectiveCamera(34, canvas.clientWidth / canvas.clientHeight, 0.1, 80);
      camera.position.set(10.5, 8.5, 12.5);
      camera.lookAt(0, 0.35, 0);

      scene.add(new THREE.HemisphereLight(0xeafff1, 0x536454, 2.25));
      const key = new THREE.DirectionalLight(0xfff1d6, 3.4);
      key.position.set(7, 11, 8);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.left = -10;
      key.shadow.camera.right = 10;
      key.shadow.camera.top = 10;
      key.shadow.camera.bottom = -10;
      scene.add(key);

      const fill = new THREE.DirectionalLight(0x87d9ac, 1.35);
      fill.position.set(-8, 5, -6);
      scene.add(fill);

      const world = new THREE.Group();
      world.rotation.y = -0.12;
      scene.add(world);

      const ground = new THREE.Mesh(
        new THREE.BoxGeometry(12, 0.18, 12),
        new THREE.MeshStandardMaterial({ color: 0xdce8dc, roughness: 0.92 })
      );
      ground.position.y = -0.18;
      ground.receiveShadow = true;
      world.add(ground);

      const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x34413b, roughness: 0.86 });
      const roadMarkMaterial = new THREE.MeshStandardMaterial({ color: 0xf5f3da, roughness: 0.95 });
      const roadPositions = [-3.15, 0, 3.15];

      for (const x of roadPositions) {
        const road = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 11.7), roadMaterial);
        road.position.set(x, -0.075, 0);
        road.receiveShadow = true;
        world.add(road);
      }
      for (const z of roadPositions) {
        const road = new THREE.Mesh(new THREE.BoxGeometry(11.7, 0.04, 0.56), roadMaterial);
        road.position.set(0, -0.075, z);
        road.receiveShadow = true;
        world.add(road);
      }
      for (const x of roadPositions) {
        for (let z = -5.2; z <= 5.2; z += 0.72) {
          const mark = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.012, 0.28), roadMarkMaterial);
          mark.position.set(x, -0.048, z);
          world.add(mark);
        }
      }
      for (const z of roadPositions) {
        for (let x = -5.2; x <= 5.2; x += 0.72) {
          const mark = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.035), roadMarkMaterial);
          mark.position.set(x, -0.048, z);
          world.add(mark);
        }
      }

      const parkMaterial = new THREE.MeshStandardMaterial({ color: 0x87b98b, roughness: 1 });
      const parkPositions = [
        [-1.55, -1.55],
        [1.55, 1.55],
        [-1.55, 4.55],
        [4.55, -1.55],
      ];
      for (const [x, z] of parkPositions) {
        const park = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.08, 1.72), parkMaterial);
        park.position.set(x, -0.035, z);
        park.receiveShadow = true;
        world.add(park);
      }

      const buildingPalette = [0xf1f0e7, 0xdce9df, 0xe8eee8, 0xe9dfcf, 0xd1e1db, 0xf4f2eb];
      const glassPalette = [0x7ba49b, 0x5d8f86, 0x93b2ac];
      const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x668a73, roughness: 0.75 });

      for (let row = -4; row <= 4; row++) {
        for (let col = -4; col <= 4; col++) {
          if (Math.abs(row % 3) === 0 || Math.abs(col % 3) === 0 || (Math.abs(row) < 2 && Math.abs(col) < 2)) continue;

          const seed = Math.abs(Math.sin((row + 9) * 12.9898 + (col + 8) * 78.233));
          const width = 0.48 + seed * 0.38;
          const depth = 0.48 + (1 - seed) * 0.34;
          const height = 0.35 + Math.pow(Math.abs(Math.sin(seed * 17.4)), 1.15) * (seed > 0.62 ? 2.35 : 1.15);
          const x = col * 0.91;
          const z = row * 0.91;
          const material = new THREE.MeshStandardMaterial({
            color: buildingPalette[Math.floor(seed * buildingPalette.length)],
            roughness: 0.72,
            metalness: 0.025,
          });
          const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
          building.position.set(x, height / 2 - 0.03, z);
          building.castShadow = true;
          building.receiveShadow = true;
          world.add(building);

          const roof = new THREE.Mesh(new THREE.BoxGeometry(width * 0.58, 0.045, depth * 0.58), roofMaterial);
          roof.position.set(x, height - 0.005, z);
          roof.castShadow = true;
          world.add(roof);

          const floors = Math.max(2, Math.floor(height / 0.38));
          const windowMaterial = new THREE.MeshStandardMaterial({
            color: glassPalette[Math.floor(seed * glassPalette.length)],
            emissive: 0x27483d,
            emissiveIntensity: 0.18,
            roughness: 0.25,
          });
          for (let floor = 0; floor < floors; floor++) {
            const y = 0.22 + floor * 0.34;
            if (y > height - 0.12) continue;
            for (const side of [-1, 1]) {
              const window = new THREE.Mesh(new THREE.BoxGeometry(width * 0.16, 0.13, 0.012), windowMaterial);
              window.position.set(x + side * width * 0.24, y, z + depth / 2 + 0.007);
              world.add(window);
            }
          }
        }
      }

      const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x6f5137, roughness: 1 });
      const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x3f8060, roughness: 0.9 });
      const treePositions = [
        [-2.25, -2.25],
        [-2.25, 2.25],
        [2.25, 2.25],
        [2.25, -2.25],
        [-4.55, 1.55],
        [4.55, 1.55],
      ];
      for (const [x, z] of treePositions) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.42, 7), trunkMaterial);
        trunk.position.set(x, 0.14, z);
        trunk.castShadow = true;
        world.add(trunk);
        const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), leafMaterial);
        crown.position.set(x, 0.48, z);
        crown.scale.y = 1.15;
        crown.castShadow = true;
        world.add(crown);
      }

      const carColors = [0xf5f5eb, 0xd6a34a, 0x397b64, 0x9b4e43];
      const carPositions = [
        [-3.15, -4.15, 0, 0],
        [0, 4.25, Math.PI, 1],
        [3.15, 2.15, 0, 2],
        [-4.15, -3.15, Math.PI / 2, 3],
        [4.15, 3.15, -Math.PI / 2, 0],
      ];
      for (const [x, z, rotation, colorIndex] of carPositions) {
        const car = new THREE.Group();
        car.position.set(x, 0.04, z);
        car.rotation.y = rotation;
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(0.34, 0.16, 0.62),
          new THREE.MeshStandardMaterial({ color: carColors[colorIndex], roughness: 0.45, metalness: 0.12 })
        );
        body.position.y = 0.12;
        body.castShadow = true;
        car.add(body);
        const cabin = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.13, 0.29),
          new THREE.MeshStandardMaterial({ color: 0x6f9192, roughness: 0.25, metalness: 0.2 })
        );
        cabin.position.set(0, 0.26, -0.04);
        cabin.castShadow = true;
        car.add(cabin);
        world.add(car);
      }

      const markerMaterial = new THREE.MeshStandardMaterial({
        color: 0x31a567,
        emissive: 0x145c36,
        emissiveIntensity: 0.55,
      });
      for (const [x, z] of [[-2.25, 0.95], [1.95, -2.1], [2.5, 1.4]]) {
        const marker = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 14), markerMaterial);
        marker.position.set(x, 0.28, z);
        world.add(marker);
      }

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let raf = 0;
      let width = canvas.clientWidth;
      let height = canvas.clientHeight;
      const resize = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (!rect || rect.width === width && rect.height === height) return;
        width = rect.width;
        height = rect.height;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      });
      resize.observe(canvas);

      const render = () => {
        if (!reducedMotion) world.rotation.y = -0.12 + Math.sin(performance.now() * 0.00018) * 0.055;
        renderer.render(scene, camera);
        if (!reducedMotion) raf = requestAnimationFrame(render);
      };
      render();

      cleanup = () => {
        cancelAnimationFrame(raf);
        resize.disconnect();
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => material.dispose());
          }
        });
        renderer.dispose();
      };
    }).catch(() => {});

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Animated three-dimensional illustrative city blocks, roads, parks and vehicles"
      className="h-full w-full"
    />
  );
}
