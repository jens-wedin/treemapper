import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, Group, LinearFilter, Mesh,
  MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Points, RingGeometry, Scene, ShaderMaterial, SRGBColorSpace, Vector2, Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { JourneyData, JourneyPerson } from '../../lib/journey';
import { loadBaseMap, paintShapes } from './baseMap';
import { heightOf, liftAbove, overMap, standAside, sway, threadCurve, toScene, type Point } from './journeyScene';
import { project } from './mapView';

/** The branch colours of the charts, lit up for a dark sky. */
export const BRANCH_LIGHT = {
  focus: '#ffffff', ff: '#5ab9f5', fm: '#4fdc92', mf: '#ff7f9c', mm: '#ffc44d',
} as const;
const OTHERS = '#71809a';
const SKY = '#070b14';
const STEPS = 28;
/** What the map sheet shows, in degrees. */
const SHEET = { west: -12, east: 42, north: 70.5, south: 47 };
const TOWNS: [string, number, number][] = [
  ['Stockholm', 18.07, 59.33], ['Göteborg', 11.97, 57.71], ['Sundsvall', 17.31, 62.39], ['Hudiksvall', 17.1, 61.73],
  ['Umeå', 20.26, 63.83], ['Falun', 15.63, 60.61], ['Oslo', 10.75, 59.91], ['Helsinki', 24.94, 60.17],
  ['København', 12.57, 55.68], ['Namur', 4.87, 50.47],
];

const pointVertex = /* glsl */`
  attribute vec3 colour; attribute float born; attribute float kin;
  uniform float year; uniform float ground; uniform float scale; uniform float dimmed;
  varying vec3 vColour; varying float vAlpha;
  void main() {
    float age = born - year;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float flash = exp(-max(age, 0.0) / 5.0);
    float size = mix(0.34, 0.62, kin) * (1.0 + 2.6 * flash);
    gl_PointSize = age < 0.0 || born > ground ? 0.0 : clamp(size * scale / -mv.z, 1.5, 64.0);
    vColour = mix(colour, vec3(1.0), flash * 0.6);
    float rest = mix(0.28, 0.95, kin) * mix(1.0, 0.45, dimmed);
    vAlpha = age < 0.0 ? 0.0 : mix(rest, 1.0, flash);
  }`;
const pointFragment = /* glsl */`
  varying vec3 vColour; varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float core = smoothstep(0.42, 0.24, d);
    gl_FragColor = vec4(vColour, vAlpha * (core + 0.45 * pow(1.0 - d, 2.0)));
  }`;
// A ribbon that always faces the viewer: WebGL draws real lines one pixel wide.
const threadVertex = /* glsl */`
  attribute vec3 tangent3; attribute float side; attribute vec3 colour; attribute float lit;
  uniform vec2 view; uniform float dimmed; uniform float width;
  varying vec3 vColour; varying float vAlpha; varying float vSide; varying float vY;
  void main() {
    vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec4 b = projectionMatrix * modelViewMatrix * vec4(position + tangent3 * 0.05, 1.0);
    vec2 along = (b.xy / b.w - a.xy / a.w) * view;
    float len = length(along);
    vec2 across = len > 1e-6 ? vec2(-along.y, along.x) / len : vec2(1.0, 0.0);
    a.xy += across * side * width * (1.0 + 1.4 * lit) / view * a.w;
    gl_Position = a;
    vColour = mix(colour, vec3(1.0), lit * 0.35);
    vAlpha = mix(0.6, mix(0.1, 1.0, lit), dimmed);
    vSide = side; vY = position.y;
  }`;
const threadFragment = /* glsl */`
  uniform float edge;
  varying vec3 vColour; varying float vAlpha; varying float vSide; varying float vY;
  void main() {
    if (vY < edge) discard;
    float d = abs(vSide);
    float tip = exp(-(vY - edge) * 0.9);
    gl_FragColor = vec4(mix(vColour, vec3(1.0), tip * 0.7), vAlpha * (smoothstep(0.5, 0.1, d) + 0.3 * (1.0 - d)));
  }`;

async function mapSheet(): Promise<{ texture: CanvasTexture; geometry: PlaneGeometry; x: number; z: number }> {
  const [x0, y0] = project(SHEET.west, SHEET.north);
  const [x1, y1] = project(SHEET.east, SHEET.south);
  const canvas = document.createElement('canvas');
  const k = 4096 / (x1 - x0);
  canvas.width = 4096;
  canvas.height = Math.round((y1 - y0) * k);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  paintShapes(ctx, await loadBaseMap('fine').catch(() => loadBaseMap('coarse')), k, {
    land: '#152238', coast: '#4d76a8', border: '#2b4060',
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = '500 34px "Public Sans Variable", sans-serif';
  ctx.fillStyle = '#9db4d3';
  for (const [name, lon, lat] of TOWNS) {
    const [x, y] = project(lon, lat);
    const [px, py] = [(x - x0) * k, (y - y0) * k];
    ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fill();
    ctx.fillText(name, px + 14, py + 11);
  }
  // No edge to the sheet: it fades into the dark on all sides.
  ctx.globalCompositeOperation = 'destination-in';
  for (const [dx, dy] of [[1, 0], [0, 1]] as const) {
    const fade = ctx.createLinearGradient(0, 0, dx * canvas.width, dy * canvas.height);
    for (const [at, alpha] of [[0, 0], [0.16, 1], [0.84, 1], [1, 0]] as const) fade.addColorStop(at, `rgba(0,0,0,${alpha})`);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.anisotropy = 8;
  const [ax, az] = toScene(SHEET.west, SHEET.north);
  const [bx, bz] = toScene(SHEET.east, SHEET.south);
  return { texture, geometry: new PlaneGeometry(bx - ax, bz - az), x: (ax + bx) / 2, z: (az + bz) / 2 };
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** The scene behind the journey page. Knows nothing of React, chapters or words. */
export class JourneyStage {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(42, 1, 0.5, 900);
  private readonly controls: OrbitControls;
  private swaying: 1 | -1 = 1;
  private readonly plumb: Mesh;
  private readonly foot: Mesh;
  /** The family, hung upside down in time: the newest years on the map, the oldest on top. */
  private readonly family = new Group();
  private readonly spots: Point[];
  private readonly pointMaterial: ShaderMaterial;
  private readonly threadMaterial: ShaderMaterial;
  private readonly threadGeometry: BufferGeometry;
  private sheet: Mesh | null = null;
  private year = 0;
  private flight: { from: [Vector3, Vector3]; to: [Vector3, Vector3]; t: number; seconds: number } | null = null;
  private gone = false;
  /** Set once somebody takes hold of the scene, so that it stops steering itself. */
  steered = false;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly data: JourneyData, private readonly ground: number) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true });
    this.renderer.setClearColor(new Color(SKY));
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, minDistance: 6, maxDistance: 320,
      // Never from below and never from the north: either way the world is upside down.
      maxPolarAngle: Math.PI * 0.45, minAzimuthAngle: -Math.PI * 0.3, maxAzimuthAngle: Math.PI * 0.3,
    });
    this.controls.addEventListener('start', () => { this.steered = true; this.flight = null; });

    this.spots = data.people.map((p, i): Point => {
      const [x, z] = toScene(p.lon, p.lat);
      const [dx, dz] = standAside(i);
      return [x + dx, heightOf(p.year), z + dz];
    });
    const colour = (p: JourneyPerson) => new Color(p.branch ? BRANCH_LIGHT[p.branch] : OTHERS);
    const kin = new Set(data.threads.flat());

    const points = new BufferGeometry();
    points.setAttribute('position', new BufferAttribute(new Float32Array(this.spots.flat()), 3));
    points.setAttribute('colour', new BufferAttribute(new Float32Array(data.people.flatMap(p => colour(p).toArray())), 3));
    points.setAttribute('born', new BufferAttribute(new Float32Array(data.people.map(p => p.year)), 1));
    points.setAttribute('kin', new BufferAttribute(new Float32Array(data.people.map((_, i) => (kin.has(i) ? 1 : 0))), 1));
    const see = { transparent: true, depthWrite: false, blending: AdditiveBlending };
    this.pointMaterial = new ShaderMaterial({
      ...see, vertexShader: pointVertex, fragmentShader: pointFragment,
      uniforms: { year: { value: 0 }, ground: { value: ground }, scale: { value: 1 }, dimmed: { value: 0 } },
    });
    const lights = new Points(points, this.pointMaterial);

    const at: number[] = [], tangent: number[] = [], side: number[] = [], tint: number[] = [], faces: number[] = [];
    for (const [parent, child] of data.threads) {
      const curve = threadCurve(this.spots[parent]!, this.spots[child]!, STEPS);
      const c = colour(data.people[parent]!).toArray();
      curve.forEach((p, i) => {
        const [a, b] = [curve[Math.max(0, i - 1)]!, curve[Math.min(STEPS, i + 1)]!];
        const dir = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize().toArray();
        const n = at.length / 3;
        for (const s of [-1, 1]) { at.push(...p); tangent.push(...dir); side.push(s); tint.push(...c); }
        if (i < STEPS) faces.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
      });
    }
    this.threadGeometry = new BufferGeometry();
    for (const [name, values, size] of [
      ['position', at, 3], ['tangent3', tangent, 3], ['side', side, 1], ['colour', tint, 3], ['lit', side.map(() => 0), 1],
    ] as const) this.threadGeometry.setAttribute(name, new BufferAttribute(new Float32Array(values), size));
    this.threadGeometry.setIndex(faces);
    this.threadMaterial = new ShaderMaterial({
      ...see, side: DoubleSide, vertexShader: threadVertex, fragmentShader: threadFragment,
      uniforms: { view: { value: new Vector2(1, 1) }, dimmed: { value: 0 }, width: { value: 3 }, edge: { value: 0 } },
    });
    const threads = new Mesh(this.threadGeometry, this.threadMaterial);
    lights.frustumCulled = threads.frustumCulled = false;
    threads.renderOrder = 2;
    lights.renderOrder = 3;
    this.family.scale.y = -1;
    this.family.position.y = heightOf(ground);
    this.family.add(threads, lights);
    const pale = new MeshBasicMaterial({ color: '#dbe7f7', transparent: true, opacity: 0.55, depthWrite: false });
    this.plumb = new Mesh(new CylinderGeometry(0.04, 0.04, 1, 6), pale);
    this.foot = new Mesh(new RingGeometry(0.45, 0.65, 40), new MeshBasicMaterial({ color: '#dbe7f7', transparent: true, side: DoubleSide, depthWrite: false }));
    this.foot.rotation.x = -Math.PI / 2;
    this.scene.add(this.plumb, this.foot);
    this.mark(null);
    this.scene.add(this.family);

    void mapSheet().then(({ texture, geometry, x, z }) => {
      // The ground everybody stands on. It used to rise with the years, which left
      // every older generation hanging under the surface.
      this.sheet = new Mesh(geometry, new MeshBasicMaterial({
        map: texture, transparent: true, opacity: 0.85, depthWrite: false, side: DoubleSide,
      }));
      this.sheet.rotation.x = -Math.PI / 2;
      this.sheet.position.set(x, -0.15, z);
      this.scene.add(this.sheet);
      if (this.gone) this.release(); else this.setYear(this.year);
    }).catch(() => { /* the lights still tell the story without a map */ });
  }

  resize(w: number, h: number) {
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    (this.threadMaterial.uniforms.view!.value as Vector2).set(w, h);
    this.pointMaterial.uniforms.scale!.value = h * dpr / (2 * Math.tan(this.camera.fov * Math.PI / 360));
  }

  setYear(year: number) {
    this.year = year;
    this.pointMaterial.uniforms.year!.value = year;
    this.threadMaterial.uniforms.edge!.value = heightOf(year);
  }

  /** A plumb line from a light to its place on the map; null takes it away. */
  mark(spot: Point | null) {
    this.plumb.visible = this.foot.visible = spot !== null && spot[1] > 0.5;
    if (!spot) return;
    this.plumb.position.set(spot[0], spot[1] / 2, spot[2]);
    this.plumb.scale.y = Math.max(spot[1], 0.01);
    this.foot.position.set(spot[0], 0, spot[2]);
  }

  /** Brings out some of the threads; an empty list treats them all alike. */
  light(threads: readonly number[]) {
    const lit = this.threadGeometry.getAttribute('lit') as BufferAttribute;
    const per = (STEPS + 1) * 2;
    (lit.array as Float32Array).fill(0);
    for (const i of threads) (lit.array as Float32Array).fill(1, i * per, (i + 1) * per);
    lit.needsUpdate = true;
    this.threadMaterial.uniforms.dimmed!.value = this.pointMaterial.uniforms.dimmed!.value = threads.length ? 1 : 0;
  }

  /** `turn` in degrees around the place, 0 being from the south. */
  flyTo(target: Point, { distance, turn = 0, tilt = 32, seconds }: { distance: number; turn?: number; tilt?: number; seconds: number }) {
    const [a, b] = [turn * Math.PI / 180, tilt * Math.PI / 180];
    const to = new Vector3(...target);
    const eye = to.clone().add(new Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(distance));
    this.steered = false;
    this.flight = { from: [this.camera.position.clone(), this.controls.target.clone()], to: [eye, to], t: 0, seconds };
    if (seconds <= 0) { this.camera.position.copy(eye); this.controls.target.copy(to); this.flight = null; }
  }
  get flying() { return this.flight !== null; }

  /** Settles on a place, swaying slowly from side to side, for as long as nobody has taken hold. */
  drift(seconds: number, towards: Point, distance: number, turning: boolean) {
    if (this.steered || this.flight) return;
    const pull = 1 - Math.exp(-seconds * 0.9);
    const { target } = this.controls;
    const offset = this.camera.position.clone().sub(target);
    target.lerp(new Vector3(...towards), pull);
    offset.multiplyScalar(1 + (distance / offset.length() - 1) * pull);
    if (turning) {
      const angle = Math.atan2(offset.x, offset.z);
      const next = sway(angle, this.swaying, seconds * 0.035);
      this.swaying = next.direction;
      offset.applyAxisAngle(new Vector3(0, 1, 0), next.angle - angle);
    }
    this.camera.position.copy(target).add(offset);
  }

  render(seconds: number) {
    if (this.flight) {
      const f = this.flight;
      f.t = Math.min(1, f.t + seconds / f.seconds);
      const s = ease(f.t);
      this.camera.position.lerpVectors(f.from[0], f.to[0], s);
      this.controls.target.lerpVectors(f.from[1], f.to[1], s);
      if (f.t >= 1) this.flight = null;
    }
    this.controls.update();
    // Dragging the whole picture sideways can take the camera down through the map.
    const lift = liftAbove(this.camera.position.y, 0);
    this.camera.position.y += lift;
    this.controls.target.y += lift;
    this.renderer.render(this.scene, this.camera);
  }

  /** Whoever is nearest the pointer among those already born, in canvas pixels. */
  pick(px: number, py: number): number | null {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    let best: number | null = null;
    let nearest = 12;
    const v = new Vector3();
    this.spots.forEach((_, i) => {
      const { year } = this.data.people[i]!;
      if (year < this.year || year > this.ground) return;
      v.set(...this.spot(i)).project(this.camera);
      if (v.z > 1) return;
      const d = Math.hypot((v.x + 1) * w / 2 - px, (1 - v.y) * h / 2 - py) + (this.data.people[i]!.branch ? 0 : 3);
      if (d < nearest) { nearest = d; best = i; }
    });
    return best;
  }
  /** Where somebody is in the picture, measured from the map. */
  spot(index: number): Point {
    const [x, , z] = this.spots[index]!;
    return [x, overMap(this.data.people[index]!.year, this.ground), z];
  }

  dispose() {
    this.gone = true;
    this.controls.dispose();
    this.release();
    this.renderer.dispose();
  }
  private release() {
    this.scene.traverse(o => {
      if (!(o instanceof Mesh || o instanceof Points)) return;
      o.geometry.dispose();
      const m = o.material as MeshBasicMaterial;
      m.map?.dispose();
      m.dispose();
    });
  }
}
