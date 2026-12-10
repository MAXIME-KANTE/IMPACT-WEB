import * as THREE from 'three';
import { gsap } from './motion';

export interface DepthScene {
  setProgress: (progress: number) => void;
  dispose: () => void;
}

interface PlaneEntry {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  baseX: number;
  baseY: number;
  baseZ: number;
}

/**
 * Nuée de photos sur l'axe Z, pilotée par la progression d'un ScrollTrigger.
 * - DPR bridé à 1.5
 * - boucle de rendu arrêtée hors viewport
 * - dispose complet des géométries, matériaux et textures
 */
export function createDepthScene(canvas: HTMLCanvasElement, sources: string[]): DepthScene | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 1, 7000);
  camera.position.set(0, 0, 1000);

  const group = new THREE.Group();
  scene.add(group);

  const loader = new THREE.TextureLoader();
  const entries: PlaneEntry[] = [];
  const textures: THREE.Texture[] = [];
  let disposed = false;
  let running = false;
  let target = 0;
  let current = 0;

  const columns = 4;
  const spacingX = 760;
  const spacingY = 540;

  const applyProgress = () => {
    const p = current;
    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      const z = entry.baseZ + p * 3900;
      entry.mesh.position.set(
        entry.baseX * (1 + p * 0.2),
        entry.baseY * (1 + p * 0.14),
        z,
      );
      const fadeIn = Math.min(1, Math.max(0, (p - 0.01) / 0.14));
      const fadeOut = Math.min(1, Math.max(0, (1 - p) / 0.2));
      entry.mesh.material.opacity = 0.96 * fadeIn * fadeOut;
    }
  };

  const render = () => {
    current += (target - current) * 0.12;
    applyProgress();
    renderer.render(scene, camera);
  };

  const start = () => {
    if (running || disposed) return;
    running = true;
    gsap.ticker.add(render);
  };

  const stop = () => {
    if (!running) return;
    running = false;
    gsap.ticker.remove(render);
  };

  sources.forEach((src, index) => {
    loader.load(src, (texture) => {
      if (disposed) {
        texture.dispose();
        return;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      textures.push(texture);

      const image = texture.image as { width?: number; height?: number };
      const ratio = image.width && image.height ? image.width / image.height : 0.78;
      const height = 470;
      const width = Math.min(560, Math.max(300, height * ratio));

      const geometry = new THREE.PlaneGeometry(width, height);
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0,
        toneMapped: false,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geometry, material);

      const col = index % columns;
      const row = Math.floor(index / columns);
      const baseX = (col - (columns - 1) / 2) * spacingX + (Math.random() - 0.5) * 280;
      const baseY = (row - 0.55) * spacingY + (Math.random() - 0.5) * 200;
      const baseZ = -2950 + ((index * 173) % 850);

      mesh.position.set(baseX, baseY, baseZ);
      mesh.rotation.z = (Math.random() - 0.5) * 0.22;
      group.add(mesh);
      entries.push({ mesh, baseX, baseY, baseZ });

      applyProgress();
    });
  });

  const resize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  const observer = new IntersectionObserver(
    (records) => {
      const visible = records.some((record) => record.isIntersecting);
      if (visible && !document.hidden) start();
      else stop();
    },
    { threshold: 0.01 },
  );
  observer.observe(canvas);

  const onVisibility = () => {
    if (document.hidden) stop();
    else start();
  };
  document.addEventListener('visibilitychange', onVisibility);

  return {
    setProgress: (progress: number) => {
      target = Math.min(1, Math.max(0, progress));
    },
    dispose: () => {
      disposed = true;
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      entries.forEach(({ mesh }) => {
        mesh.geometry.dispose();
        mesh.material.dispose();
        group.remove(mesh);
      });
      textures.forEach((texture) => texture.dispose());
      entries.length = 0;
      textures.length = 0;
      renderer.dispose();
    },
  };
}
