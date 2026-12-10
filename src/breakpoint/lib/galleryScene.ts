import * as THREE from 'three';
import { gsap } from './motion';

export interface GalleryScene {
  setProgress: (progress: number) => void;
  dispose: () => void;
}

interface TileEntry {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  baseX: number;
  baseY: number;
}

/**
 * Galerie interactive : glisser pour se déplacer, molette pour zoomer.
 * Les plans arrivent depuis l'axe Z au fil du scroll (progress du ScrollTrigger).
 */
export function createGalleryScene(canvas: HTMLCanvasElement, sources: string[]): GalleryScene | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 10, 9000);
  camera.position.set(0, 0, 1500);

  const group = new THREE.Group();
  scene.add(group);

  const loader = new THREE.TextureLoader();
  const tiles: TileEntry[] = [];
  const textures: THREE.Texture[] = [];

  const cols = 3;
  const cellW = 620;
  const cellH = 720;
  const planeW = 560;
  const planeH = 680;

  let disposed = false;
  let running = false;
  let progress = 0;
  let smoothProgress = 0;
  let panX = 0;
  let panY = 0;
  let targetPanX = 0;
  let targetPanY = 0;
  let zoom = 1500;
  let targetZoom = 1500;

  const maxPan = () => {
    const height = canvas.clientHeight || 1;
    const width = canvas.clientWidth || 1;
    const visibleHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const visibleWidth = visibleHeight * (width / height);
    const halfX = Math.max(0, (cols * cellW - planeW) / 2 + planeW / 2 - visibleWidth / 2);
    const halfY = Math.max(0, (planeH / 2 + (cellH * (2 - 1)) / 2) - visibleHeight / 2);
    return { x: halfX, y: halfY, worldPerPixel: visibleWidth / width };
  };

  const clampPan = () => {
    const { x, y } = maxPan();
    targetPanX = Math.min(x, Math.max(-x, targetPanX));
    targetPanY = Math.min(y, Math.max(-y, targetPanY));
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
      const imageRatio = image.width && image.height ? image.width / image.height : 0.82;
      const planeRatio = planeW / planeH;
      if (imageRatio > planeRatio) {
        const repeatX = planeRatio / imageRatio;
        texture.repeat.set(repeatX, 1);
        texture.offset.set((1 - repeatX) / 2, 0);
      } else {
        const repeatY = imageRatio / planeRatio;
        texture.repeat.set(1, repeatY);
        texture.offset.set(0, (1 - repeatY) / 2);
      }

      const geometry = new THREE.PlaneGeometry(planeW, planeH);
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(geometry, material);

      const col = index % cols;
      const row = Math.floor(index / cols);
      const baseX = (col - (cols - 1) / 2) * cellW;
      const baseY = ((2 - 1) / 2 - row) * cellH;

      mesh.position.set(baseX, baseY, -1500);
      group.add(mesh);
      tiles.push({ mesh, baseX, baseY });
    });
  });

  const resize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    clampPan();
  };

  const render = () => {
    smoothProgress += (progress - smoothProgress) * 0.09;
    panX += (targetPanX - panX) * 0.12;
    panY += (targetPanY - panY) * 0.12;
    zoom += (targetZoom - zoom) * 0.12;
    camera.position.z = zoom;
    group.position.set(panX, panY, 0);

    tiles.forEach((tile, index) => {
      const local = Math.min(1, Math.max(0, (smoothProgress - index * 0.03) / 0.55));
      const eased = 1 - Math.pow(1 - local, 3);
      tile.mesh.position.z = -1500 * (1 - eased);
      tile.mesh.scale.setScalar(0.9 + 0.1 * eased);
      tile.mesh.material.opacity = eased;
    });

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

  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!dragging) return;
    const { worldPerPixel } = maxPan();
    // Le contenu suit le pointeur (glisser vers la droite pousse la galerie à droite).
    targetPanX += (event.clientX - lastX) * worldPerPixel;
    targetPanY -= (event.clientY - lastY) * worldPerPixel;
    lastX = event.clientX;
    lastY = event.clientY;
    clampPan();
  };

  const onPointerUp = (event: PointerEvent) => {
    dragging = false;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  };

  const onWheel = (event: WheelEvent) => {
    const next = Math.min(2500, Math.max(860, targetZoom + event.deltaY * 0.7));
    // Au bout du zoom, on laisse la page défiler normalement.
    if (next === targetZoom) return;
    // Lenis écoute la molette sur window : on bloque la propagation.
    event.preventDefault();
    event.stopPropagation();
    targetZoom = next;
    clampPan();
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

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
    setProgress: (value: number) => {
      progress = Math.min(1, Math.max(0, value));
    },
    dispose: () => {
      disposed = true;
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      tiles.forEach(({ mesh }) => {
        mesh.geometry.dispose();
        mesh.material.dispose();
        group.remove(mesh);
      });
      textures.forEach((texture) => texture.dispose());
      tiles.length = 0;
      textures.length = 0;
      renderer.dispose();
    },
  };
}
