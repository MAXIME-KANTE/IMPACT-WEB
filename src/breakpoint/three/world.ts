import * as THREE from 'three';
import gsap from 'gsap';

/* ==========================================================================
   Le monde IMPACT : une seule scène 3D pour tout le site.
   Des milliers de particules d'or passent d'une forme à l'autre :
   nuage → mots de l'intro → champ de lumière ondulant derrière le site.
   Les ondes de choc traversent les particules (intro, sections, clics).
   ========================================================================== */

export type CameraMode = 'text' | 'field';

const FIELD_DEPTH = 50;
const FIELD_NEAR = 4;

const vertexShader = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec4 aRand;

  uniform float uTime;
  uniform float uProgress;
  uniform float uBurst;
  uniform float uFromField;
  uniform float uToField;
  uniform float uScroll;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uShockOrigin;
  uniform float uShockAge;
  uniform float uShockStrength;

  varying float vBright;
  varying float vFade;
  varying float vTint;

  vec3 field(vec3 p) {
    float z = mod(p.z + uScroll + ${FIELD_DEPTH.toFixed(1)} - ${FIELD_NEAR.toFixed(1)}, ${FIELD_DEPTH.toFixed(1)}) - ${(FIELD_DEPTH - FIELD_NEAR).toFixed(1)};
    float y = -2.3
      + sin(p.x * 0.31 + uTime * 0.55) * 0.3
      + cos(z * 0.24 + uTime * 0.42) * 0.34
      + sin((p.x + z) * 0.11 + uTime * 0.27) * 0.45;
    return vec3(p.x, y, z);
  }

  float easeInOutCubic(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    vec3 from = uFromField > 0.5 ? field(aFrom) : aFrom;
    vec3 to = uToField > 0.5 ? field(aTo) : aTo;

    float t = clamp((uProgress - aRand.w * 0.35) / 0.65, 0.0, 1.0);
    float e = easeInOutCubic(t);
    vec3 dir = aRand.xyz * 2.0 - 1.0;
    vec3 p = mix(from, to, e) + dir * uBurst * sin(3.14159 * e);

    /* Respiration légère des particules, surtout visible sur les mots. */
    p += dir * 0.025 * sin(uTime * 1.7 + aRand.w * 31.0);

    /* Onde de choc : un anneau qui part de l'origine et s'affaiblit. */
    float fieldWeight = mix(uFromField, uToField, e);
    float d = distance(p, uShockOrigin);
    float front = uShockAge * 9.0;
    float band = exp(-pow(d - front, 2.0) / 1.4) * uShockStrength * exp(-uShockAge * 0.9);
    vec3 away = normalize(p - uShockOrigin + vec3(0.0001));
    p += mix(away * band * 0.9 + vec3(0.0, 0.0, band * 0.6), vec3(0.0, band * 1.6, 0.0), fieldWeight);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float depth = -mv.z;
    gl_PointSize = uSize * (0.55 + aRand.y * 0.9) * uPixelRatio * (1.0 + band * 0.8) / max(depth, 0.5);

    vBright = band;
    vTint = aRand.x;
    vFade = mix(1.0, clamp(1.0 - (depth - 8.0) / 40.0, 0.0, 1.0) * smoothstep(0.6, 3.0, depth), fieldWeight);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uAlpha;
  varying float vBright;
  varying float vFade;
  varying float vTint;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.05, r);
    vec3 gold = vec3(0.91, 0.71, 0.17);
    vec3 deep = vec3(0.80, 0.55, 0.10);
    vec3 cream = vec3(0.98, 0.95, 0.88);
    vec3 color = mix(mix(deep, gold, vTint), cream, clamp(vBright * 0.45 + vTint * 0.25, 0.0, 1.0));
    gl_FragColor = vec4(color, soft * uAlpha * vFade * (0.8 + vBright * 0.6));
  }
`;

interface WorldOptions {
  count: number;
  mobile: boolean;
}

export class ImpactWorld {
  readonly canvas: HTMLCanvasElement;
  readonly count: number;
  readonly mobile: boolean;
  introActive = false;
  /** Appelé à chaque onde de choc (pour le son). */
  onShock: ((strength: number, ambient: boolean) => void) | null = null;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private material: THREE.ShaderMaterial;
  private geometry: THREE.BufferGeometry;
  private fromAttr: THREE.BufferAttribute;
  private toAttr: THREE.BufferAttribute;
  private fieldPositions: Float32Array;
  private cloudPositions: Float32Array;
  private uniforms: Record<string, THREE.IUniform>;
  private cameraPos = new THREE.Vector3(0, 0, 10);
  private cameraLook = new THREE.Vector3(0, 0, 0);
  private shake = { x: 0, y: 0 };
  private pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  private scroll = { target: 0, current: 0 };
  private clock = new THREE.Clock();
  private frame = 0;
  private running = false;
  private disposed = false;
  private morphTween: gsap.core.Tween | null = null;
  private emblem: THREE.Group | null = null;
  private emblemMaterials: THREE.Material[] = [];
  private emblemFade = { value: 0 };
  private pulseClock = 0;

  constructor(options: WorldOptions) {
    this.count = options.count;
    this.mobile = options.mobile;

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'bp-world';
    this.canvas.setAttribute('aria-hidden', 'true');

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.mobile ? 1.25 : 1.6));
    this.renderer.setClearColor(0x000000, 0);

    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);

    this.fieldPositions = this.buildField();
    this.cloudPositions = this.buildCloud();

    this.geometry = new THREE.BufferGeometry();
    /* L'attribut position sert seulement au calcul des bornes : il est neutre. */
    this.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.count * 3), 3));
    this.fromAttr = new THREE.BufferAttribute(this.fieldPositions.slice(), 3);
    this.toAttr = new THREE.BufferAttribute(this.fieldPositions.slice(), 3);
    this.fromAttr.setUsage(THREE.DynamicDrawUsage);
    this.toAttr.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('aFrom', this.fromAttr);
    this.geometry.setAttribute('aTo', this.toAttr);
    const rand = new Float32Array(this.count * 4);
    for (let i = 0; i < rand.length; i += 1) rand[i] = Math.random();
    this.geometry.setAttribute('aRand', new THREE.BufferAttribute(rand, 4));
    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1000);

    this.uniforms = {
      uTime: { value: 0 },
      uProgress: { value: 1 },
      uBurst: { value: 0 },
      uFromField: { value: 1 },
      uToField: { value: 1 },
      uScroll: { value: 0 },
      uSize: { value: this.mobile ? 40 : 46 },
      uPixelRatio: { value: this.renderer.getPixelRatio() },
      uShockOrigin: { value: new THREE.Vector3(0, -2, -8) },
      uShockAge: { value: 100 },
      uShockStrength: { value: 0 },
      uAlpha: { value: 0 },
    };

    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(this.geometry, this.material);
    points.frustumCulled = false;
    this.scene.add(points);

    this.setCamera('field', 0);
    this.resize();

    window.addEventListener('resize', this.resize);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('pointermove', this.onPointer, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibility);
    this.onScroll();
    this.start();
  }

  /* ---------- Formes ---------- */

  private buildField(): Float32Array {
    const positions = new Float32Array(this.count * 3);
    const cols = this.mobile ? 60 : 140;
    const rows = Math.ceil(this.count / cols);
    const halfWidth = this.mobile ? 9 : 22;
    for (let i = 0; i < this.count; i += 1) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      positions[i * 3] = -halfWidth + (c / (cols - 1)) * halfWidth * 2 + (Math.random() - 0.5) * 0.08;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = -(FIELD_DEPTH - FIELD_NEAR) + (r / rows) * FIELD_DEPTH;
    }
    return positions;
  }

  private buildCloud(): Float32Array {
    const positions = new Float32Array(this.count * 3);
    for (let i = 0; i < this.count; i += 1) {
      const radius = 4 + Math.pow(Math.random(), 0.6) * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * radius * 0.7;
      positions[i * 3 + 2] = Math.cos(phi) * radius - 6;
    }
    return positions;
  }

  /** Taille maximale du mot dans la scène, adaptée à l'écran. */
  private wordBox(): { width: number; height: number } {
    const distance = 10;
    const visibleHeight = 2 * distance * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const visibleWidth = visibleHeight * this.camera.aspect;
    return { width: Math.min(11.5, visibleWidth * 0.84), height: visibleHeight * 0.36 };
  }

  /** Échantillonne un mot dessiné en Anton et répartit les particules dessus. */
  wordPositions(word: string): Float32Array {
    const fontSize = 220;
    const font = `400 ${fontSize}px Anton, 'Arial Narrow', sans-serif`;
    const probe = document.createElement('canvas').getContext('2d');
    if (!probe) return this.cloudPositions.slice();
    probe.font = font;
    const textWidth = Math.ceil(probe.measureText(word).width);
    const pad = 20;
    const canvas = document.createElement('canvas');
    canvas.width = textWidth + pad * 2;
    canvas.height = Math.round(fontSize * 1.1) + pad * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return this.cloudPositions.slice();
    ctx.font = font;
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(word, canvas.width / 2, canvas.height / 2);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

    const step = this.mobile ? 4 : 3;
    const samples: number[] = [];
    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) {
        if (data[(y * canvas.width + x) * 4 + 3] > 128) samples.push(x, y);
      }
    }
    const sampleCount = samples.length / 2;
    const positions = new Float32Array(this.count * 3);
    if (sampleCount === 0) return this.cloudPositions.slice();

    const box = this.wordBox();
    /* Hauteur réelle des capitales Anton ≈ 0,74 × la taille de police. */
    const scale = Math.min(box.width / textWidth, box.height / (fontSize * 0.74));
    /* 86 % des particules dessinent le mot, le reste reste en poussière autour. */
    const wordShare = Math.floor(this.count * 0.86);
    for (let i = 0; i < this.count; i += 1) {
      if (i < wordShare) {
        const s = Math.floor(Math.random() * sampleCount);
        positions[i * 3] = (samples[s * 2] - canvas.width / 2 + (Math.random() - 0.5) * step) * scale;
        positions[i * 3 + 1] = -(samples[s * 2 + 1] - canvas.height / 2 + (Math.random() - 0.5) * step) * scale;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
      } else {
        positions[i * 3] = this.cloudPositions[i * 3] * 1.3;
        positions[i * 3 + 1] = this.cloudPositions[i * 3 + 1] * 1.3;
        positions[i * 3 + 2] = this.cloudPositions[i * 3 + 2] - 8;
      }
    }
    return positions;
  }

  /** Anneau de particules autour du logo (rayon en pixels d'écran). */
  ringPositions(radiusPx: number): Float32Array {
    const distance = 10;
    const visibleHeight = 2 * distance * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const radius = (radiusPx / Math.max(this.canvas.clientHeight || window.innerHeight, 1)) * visibleHeight;
    const positions = new Float32Array(this.count * 3);
    const ringShare = Math.floor(this.count * 0.82);
    for (let i = 0; i < this.count; i += 1) {
      if (i < ringShare) {
        const angle = Math.random() * Math.PI * 2;
        /* Anneau principal + fins anneaux extérieurs, comme une onde figée. */
        const band = Math.random();
        const r = band < 0.7
          ? radius + (Math.random() - 0.5) * radius * 0.12
          : radius * (1.25 + Math.random() * 0.5);
        positions[i * 3] = Math.cos(angle) * r;
        positions[i * 3 + 1] = Math.sin(angle) * r;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
      } else {
        positions[i * 3] = this.cloudPositions[i * 3] * 1.3;
        positions[i * 3 + 1] = this.cloudPositions[i * 3 + 1] * 1.3;
        positions[i * 3 + 2] = this.cloudPositions[i * 3 + 2] - 8;
      }
    }
    return positions;
  }

  /** Médaillon IMPACT en 3D, posé sur l'horizon du champ, avec un halo d'or. */
  loadEmblem(url: string): void {
    if (this.emblem) return;
    const group = new THREE.Group();
    const loader = new THREE.TextureLoader();
    const texture = loader.load(url);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;

    const face = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0, depthWrite: false });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.2, 96), face);

    /* Tranche dorée de la pièce, visible quand elle tourne. */
    const rimMaterial = new THREE.MeshBasicMaterial({ color: 0xcda325, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.22, 2.22, 0.16, 96, 1, true), rimMaterial);
    rim.rotation.x = Math.PI / 2;
    rim.position.z = -0.08;

    /* Dos de la pièce : or uni, pour ne pas montrer le logo à l'envers. */
    const backMaterial = new THREE.MeshBasicMaterial({ color: 0xb98d1a, transparent: true, opacity: 0, depthWrite: false });
    const back = new THREE.Mesh(new THREE.CircleGeometry(2.22, 96), backMaterial);
    back.rotation.y = Math.PI;
    back.position.z = -0.16;

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 256;
    glowCanvas.height = 256;
    const gctx = glowCanvas.getContext('2d');
    if (gctx) {
      const gradient = gctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      gradient.addColorStop(0, 'rgba(255, 214, 120, 0.55)');
      gradient.addColorStop(0.35, 'rgba(232, 181, 44, 0.22)');
      gradient.addColorStop(1, 'rgba(232, 181, 44, 0)');
      gctx.fillStyle = gradient;
      gctx.fillRect(0, 0, 256, 256);
    }
    const glowMaterial = new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(glowCanvas),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glow = new THREE.Sprite(glowMaterial);
    glow.scale.set(11, 11, 1);
    glow.position.z = -0.4;

    group.add(glow, back, rim, disc);
    group.position.set(0, this.emblemBaseY(), -30);
    group.scale.setScalar(this.mobile ? 0.95 : 1.15);
    this.scene.add(group);
    this.emblem = group;
    this.emblemMaterials = [face, rimMaterial, backMaterial, glowMaterial];
  }

  /** Hauteur du médaillon : sur l'horizon, au-dessus du champ. */
  private emblemBaseY(): number {
    return 1.1;
  }

  /** Fait apparaître (ou disparaître) le médaillon dans le champ. */
  showEmblem(visible: boolean, duration = 1.4): void {
    gsap.to(this.emblemFade, { value: visible ? 1 : 0, duration, ease: 'power2.out' });
  }

  /* ---------- Transitions ---------- */

  /** Place immédiatement les particules sur une forme. */
  setShape(shape: 'cloud' | 'field' | Float32Array): void {
    const target = shape === 'cloud' ? this.cloudPositions : shape === 'field' ? this.fieldPositions : shape;
    const isField = shape === 'field' ? 1 : 0;
    this.morphTween?.kill();
    (this.fromAttr.array as Float32Array).set(target);
    (this.toAttr.array as Float32Array).set(target);
    this.fromAttr.needsUpdate = true;
    this.toAttr.needsUpdate = true;
    this.uniforms.uFromField.value = isField;
    this.uniforms.uToField.value = isField;
    this.uniforms.uProgress.value = 1;
    this.uniforms.uBurst.value = 0;
  }

  /** Fait voyager les particules vers une nouvelle forme (avec explosion). */
  morphTo(
    shape: 'cloud' | 'field' | Float32Array,
    options: { duration?: number; burst?: number; ease?: string } = {},
  ): gsap.core.Tween {
    const target = shape === 'cloud' ? this.cloudPositions : shape === 'field' ? this.fieldPositions : shape;
    this.morphTween?.kill();
    (this.fromAttr.array as Float32Array).set(this.toAttr.array as Float32Array);
    (this.toAttr.array as Float32Array).set(target);
    this.fromAttr.needsUpdate = true;
    this.toAttr.needsUpdate = true;
    this.uniforms.uFromField.value = this.uniforms.uToField.value;
    this.uniforms.uToField.value = shape === 'field' ? 1 : 0;
    this.uniforms.uProgress.value = 0;
    this.uniforms.uBurst.value = options.burst ?? 0.8;
    this.morphTween = gsap.to(this.uniforms.uProgress, {
      value: 1,
      duration: options.duration ?? 1.2,
      ease: options.ease ?? 'none',
    });
    return this.morphTween;
  }

  /** Onde de choc depuis un point de la scène. */
  shock(origin?: THREE.Vector3Like, strength = 1, ambient = false): void {
    const o = origin ?? (this.uniforms.uToField.value > 0.5 ? { x: 0, y: -2.3, z: -9 } : { x: 0, y: 0, z: 0 });
    (this.uniforms.uShockOrigin.value as THREE.Vector3).set(o.x, o.y, o.z);
    this.uniforms.uShockAge.value = 0;
    this.uniforms.uShockStrength.value = strength;
    this.onShock?.(strength, ambient);
  }

  /** Onde au point cliqué : rayon caméra → plan du champ. */
  shockAtScreen(clientX: number, clientY: number, strength = 0.7): void {
    const ndc = new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 2.3);
    const hit = new THREE.Vector3();
    if (ray.ray.intersectPlane(plane, hit) && hit.z < FIELD_NEAR) this.shock(hit, strength);
    else this.shock(undefined, strength * 0.8);
  }

  /** Secousse de caméra. */
  quake(power = 1): void {
    gsap.fromTo(
      this.shake,
      { x: 0, y: 0 },
      {
        keyframes: {
          x: [0.22, -0.18, 0.13, -0.08, 0.04, 0].map((v) => v * power),
          y: [-0.15, 0.17, -0.1, 0.06, -0.02, 0].map((v) => v * power),
        },
        duration: 0.5,
        ease: 'none',
      },
    );
  }

  setCamera(mode: CameraMode, duration = 1.4): void {
    const pos = mode === 'text' ? { x: 0, y: 0, z: 10 } : { x: 0, y: 0.7, z: 6.5 };
    const look = mode === 'text' ? { x: 0, y: 0, z: 0 } : { x: 0, y: -2.1, z: -6 };
    if (duration === 0) {
      this.cameraPos.set(pos.x, pos.y, pos.z);
      this.cameraLook.set(look.x, look.y, look.z);
      return;
    }
    gsap.to(this.cameraPos, { ...pos, duration, ease: 'power3.inOut' });
    gsap.to(this.cameraLook, { ...look, duration, ease: 'power3.inOut' });
  }

  fadeTo(alpha: number, duration = 0.8): void {
    gsap.to(this.uniforms.uAlpha, { value: alpha, duration, ease: 'power2.out' });
  }

  /** Affiche directement le champ (visite déjà faite, sans intro). */
  showField(): void {
    if (this.introActive) return;
    this.setShape('field');
    this.setCamera('field', 0);
    this.fadeTo(0.9, 1.2);
    this.showEmblem(true, 1.6);
  }

  /** Place la toile dans un conteneur (l'intro) ou derrière le site. */
  attach(container: HTMLElement, front: boolean): void {
    if (this.canvas.parentElement !== container) container.prepend(this.canvas);
    this.canvas.classList.toggle('is-front', front);
    this.resize();
  }

  /* ---------- Boucle ---------- */

  private onScroll = () => {
    this.scroll.target = window.scrollY * 0.011;
  };

  private onPointer = (event: PointerEvent) => {
    this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  };

  private onVisibility = () => {
    if (document.hidden) this.stop();
    else this.start();
  };

  /* La toile prend exactement la zone visible (sans la barre de défilement) :
     son centre coïncide au pixel près avec celui des éléments HTML de l'intro. */
  private resize = () => {
    const width = this.canvas.clientWidth || document.documentElement.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || document.documentElement.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
  };

  private start(): void {
    if (this.running || this.disposed) return;
    this.running = true;
    this.clock.getDelta();
    const tick = () => {
      if (!this.running) return;
      this.render(Math.min(this.clock.getDelta(), 0.05));
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private stop(): void {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  private render(delta: number): void {
    this.uniforms.uTime.value += delta;
    this.uniforms.uShockAge.value += delta;

    this.scroll.current += (this.scroll.target - this.scroll.current) * 0.08;
    this.uniforms.uScroll.value = this.scroll.current;

    /* Pendant l'intro la caméra reste parfaitement centrée sur le logo. */
    const px = this.introActive ? 0 : this.pointer.x;
    const py = this.introActive ? 0 : this.pointer.y;
    this.pointer.sx += (px - this.pointer.sx) * 0.05;
    this.pointer.sy += (py - this.pointer.sy) * 0.05;

    this.camera.position.set(
      this.cameraPos.x + this.pointer.sx * 0.45 + this.shake.x,
      this.cameraPos.y - this.pointer.sy * 0.25 + this.shake.y,
      this.cameraPos.z,
    );
    this.camera.lookAt(this.cameraLook);

    if (this.emblem) {
      const t = this.uniforms.uTime.value as number;
      /* Sur téléphone le texte passe devant : le médaillon reste en filigrane. */
      const fade = this.emblemFade.value * (this.mobile ? 0.3 : 1);
      /* La pièce se balance comme une médaille qui accroche la lumière,
         et fait un tour complet de temps en temps. */
      this.emblem.rotation.y = Math.sin(t * 0.6) * 0.55;
      this.emblem.position.y = this.emblemBaseY() + Math.sin(t * 0.9) * 0.18;
      this.emblem.visible = fade > 0.001;
      const [face, rim, back, glow] = this.emblemMaterials as THREE.MeshBasicMaterial[];
      face.opacity = fade;
      rim.opacity = fade * 0.9;
      back.opacity = fade;
      glow.opacity = fade * (0.75 + Math.sin(t * 1.6) * 0.15);

      /* Toutes les 6 s, le médaillon envoie une onde dans le champ. */
      this.pulseClock += delta;
      if (this.emblemFade.value > 0.5 && !this.introActive && this.pulseClock > 6) {
        this.pulseClock = 0;
        if ((this.uniforms.uShockAge.value as number) > 2.5) this.shock({ x: 0, y: -2.3, z: -26 }, 0.75, true);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.disposed = true;
    this.stop();
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('pointermove', this.onPointer);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
    this.canvas.remove();
  }
}

let worldPromise: Promise<ImpactWorld | null> | null = null;

/** Crée le monde une seule fois pour toute la page. Null si WebGL est absent. */
export function getWorld(): Promise<ImpactWorld | null> {
  if (!worldPromise) {
    worldPromise = (async () => {
      try {
        const mobile = window.matchMedia('(max-width: 767px)').matches;
        const world = new ImpactWorld({ count: mobile ? 6000 : 14000, mobile });
        document.body.prepend(world.canvas);
        return world;
      } catch {
        return null;
      }
    })();
  }
  return worldPromise;
}
