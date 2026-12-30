import {
  BoxGeometry, BufferAttribute, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Fog, Group,
  ImageBitmapLoader, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator,
  Raycaster, Scene, Shape, ShapeGeometry, SRGBColorSpace, Texture, Vector2, WebGLRenderer, type Material,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { projects as work } from "@/lib/data";
import { COUNT, looks, plates, STEP, tones, type Look } from "./looks";

// One unit is the width of a laptop. The camera looks straight ahead, so anything
// facing it stays a true rectangle and the code can be laid over it as real text.
const EYE = 0.7;
const AWAY = 3;
const R = 0.208 * COUNT; // keeps the same space between devices, however many there are
const DISC = R + 0.56;

/** Any CSS colour, as a three.js colour */
function paint(css: string) {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = css;
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
}

function drawing(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!);
  const t = new CanvasTexture(el);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const radial = (stops: [number, string][]) =>
  drawing(512, 512, (c) => {
    const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
    for (const [at, color] of stops) g.addColorStop(at, color);
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
  });

const keyboard = () =>
  drawing(1024, 532, (c) => {
    const rows = [14, 14, 13, 12, 11];
    c.fillStyle = "#2a3338";
    c.beginPath();
    c.roundRect(72, 52, 880, 250, 10);
    c.fill();
    c.fillStyle = "#3d484e";
    const key = (x: number, y: number, w: number) => { c.beginPath(); c.roundRect(x, y, w, 36, 6); c.fill(); };
    rows.forEach((n, y) => { for (let i = 0; i < n; i++) key(80 + (i * 866) / n, 60 + y * 40, 866 / n - 5); });
    [70, 70, 90, 360, 90, 70, 70].reduce((x, w) => (key(x, 260, w), x + w + 7.500), 80);
    c.fillStyle = "rgb(255 255 255 / 0.5)";
    c.strokeStyle = "rgb(30 45 55 / 0.22)";
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(332, 332, 360, 170, 12);
    c.fill();
    c.stroke();
  });

/** A rectangle standing on y = 0 with its own radius for the top and bottom corners */
function outline(w: number, h: number, top: number, bottom = top) {
  const x = w / 2;
  return new Shape()
    .moveTo(-x + bottom, 0).lineTo(x - bottom, 0).quadraticCurveTo(x, 0, x, bottom)
    .lineTo(x, h - top).quadraticCurveTo(x, h, x - top, h)
    .lineTo(-x + top, h).quadraticCurveTo(-x, h, -x, h - top)
    .lineTo(-x, bottom).quadraticCurveTo(-x, 0, -x + bottom, 0);
}

function slab(w: number, h: number, t: number, top: number, bottom: number, material: Material) {
  const b = Math.min(0.0035, t / 4);
  const g = new ExtrudeGeometry(outline(w - 2 * b, h - 2 * b, top, bottom), { depth: t - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 });
  return new Mesh(g.translate(0, b, -t / 2 + b), material);
}

type Crop = { x: number; y: number; w: number; h: number; W: number; H: number };
/** An iPhone screen inside a screenshot */
const voice = (n: number): Crop => ({ x: 178.5 + n * 433, y: 90, w: 377, h: 820, W: 1600, H: 1000 });
const duoWindow: Crop = { x: 104, y: 73, w: 1122, h: 701, W: 1600, H: 914 };
const duoPhone: Crop = { x: 1245, y: 263, w: 265, h: 584, W: 1600, H: 914 };

/** A lit screen. Texture rows run from the top, as image bitmaps cannot be flipped. */
function display(w: number, h: number, r: number, material: Material, crop?: Crop) {
  const g = new ShapeGeometry(outline(w, h, r), 10);
  const at = g.attributes.position;
  const uv = new Float32Array(at.count * 2);
  for (let i = 0; i < at.count; i++) {
    const u = at.getX(i) / w + 0.5;
    const v = 1 - at.getY(i) / h;
    uv[i * 2] = crop ? (crop.x + u * crop.w) / crop.W : u;
    uv[i * 2 + 1] = crop ? (crop.y + v * crop.h) / crop.H : v;
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  return new Mesh(g, material);
}

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

function createStage(canvas: HTMLCanvasElement) {
  const projects = work.map((p) => ({ src: p.image.src, look: looks[p.slug], icon: `/work/icon-${p.slug}.webp` }));
  let changed = () => {};
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera();
  camera.position.set(0, EYE, AWAY);
  camera.updateMatrixWorld();

  const pmrem = new PMREMGenerator(renderer);
  const light = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  scene.environment = light.texture;
  scene.environmentIntensity = 0.62;
  const sun = new DirectionalLight("#ffffff", 1.5);
  sun.position.set(-2, 4, 3.500);
  scene.add(sun);

  const wall = Object.fromEntries(Object.entries(tones).map(([k, [h, c]]) => [k, paint(`oklch(0.9 ${c} ${h})`)]));
  const fog = new Fog(wall[projects[0].look.tone].clone(), 3.1, 5);
  scene.fog = fog;
  let wanted = wall[projects[0].look.tone];

  const metalOf = Object.fromEntries(Object.entries(tones).map(([k, [h, c]]) =>
    [k, new MeshStandardMaterial({ color: paint(`oklch(0.9 ${c * 0.45} ${h})`), metalness: 0.35, roughness: 0.42 })]));
  const dark = new MeshStandardMaterial({ color: "#1b2125", metalness: 0.4, roughness: 0.4 });
  const glass = new MeshStandardMaterial({ color: "#0c0f11", metalness: 0, roughness: 0.3 });
  const black = new MeshBasicMaterial({ color: "#000000" });
  const titanium = new MeshStandardMaterial({ color: "#a9a6a0", metalness: 0.75, roughness: 0.35 });
  const keys = new MeshStandardMaterial({ map: keyboard(), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -1 });
  const blob = radial([[0, "rgb(20 40 50 / 1)"], [0.45, "rgb(20 40 50 / 0.48)"], [1, "rgb(20 40 50 / 0)"]]);

  /* The turntable. Everything on it is fixed; only the table turns. */
  const table = new Group();
  table.position.z = -R;
  scene.add(table);
  const flat = (r: number, map: Texture, y: number, order: number) => {
    const m = new Mesh(new CircleGeometry(r, 160).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false }));
    m.position.y = y;
    m.renderOrder = order;
    table.add(m);
  };
  flat(DISC + 0.46, radial([[0, "rgb(33 66 84 / 0)"], [0.8, "rgb(33 66 84 / 0.4)"], [0.87, "rgb(33 66 84 / 0.22)"], [1, "rgb(33 66 84 / 0)"]]), -0.05, -4);
  flat(DISC, radial([[0, "rgb(255 255 255 / 0)"], [0.5, "rgb(255 255 255 / 0)"], [0.88, "rgb(255 255 255 / 0.6)"], [0.992, "rgb(255 255 255 / 0.66)"], [0.996, "rgb(255 255 255 / 1)"], [1, "rgb(255 255 255 / 1)"]]), 0, -3);
  const rim = new Mesh(new CylinderGeometry(DISC, DISC, 0.045, 160, 1, true), new MeshStandardMaterial({ color: "#a9bcc6", roughness: 0.5, metalness: 0.2, fog: false }));
  rim.position.y = -0.0225;
  table.add(rim);
  const ticks = new InstancedMesh(new PlaneGeometry(0.008, 0.036).rotateX(-Math.PI / 2).translate(0, 0.001, DISC * 0.981), new MeshBasicMaterial({ color: "#25454f", transparent: true, opacity: 0.5, depthWrite: false, fog: false }), COUNT * 10);
  for (let i = 0; i < COUNT * 10; i++) ticks.setMatrixAt(i, new Matrix4().makeRotationY((i / COUNT / 10) * Math.PI * 2));
  ticks.renderOrder = -2;
  table.add(ticks);

  const loader = new ImageBitmapLoader();
  const textures: Texture[] = [];
  /** Things standing next to a laptop, which move in on a narrow screen */
  const beside: { g: Group; x: number }[] = [];

  const items = projects.map(({ src, look, icon }, i) => {
    const metal = metalOf[look.tone];
    const texture = new Texture();
    texture.colorSpace = SRGBColorSpace;
    texture.flipY = false;
    texture.anisotropy = 8;
    textures.push(texture);
    const screen = new MeshBasicMaterial({ map: texture }); // lit from inside, so its colours stay exact

    const spot = new Group();
    spot.position.set(Math.sin(i * STEP) * R, 0, Math.cos(i * STEP) * R);
    spot.rotation.y = i * STEP;
    table.add(spot);

    const shades = ([[1.7, 1.3, 0.1, 0.42], [1.14, 0.2, 0, 0.6]] as const).map(([w, d, z, strength]) => {
      const m = new Mesh(new PlaneGeometry(w, d).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, fog: false }));
      m.position.set(0, 0.002, z);
      m.renderOrder = -1;
      spot.add(m);
      return { m, z, strength };
    });

    const body = new Group();
    spot.add(body);
    const lid = new Group(); // the part that leans back
    body.add(lid);
    const { sw, sh, yb, t, lean } = plates[look.kind];
    lid.position.y = yb;

    const phone = (scale: number, crop: Crop) => {
      const g = new Group();
      const w = 0.299 * scale, h = 0.63 * scale, r = 0.05 * scale;
      const front = display(w - 0.006, h - 0.006, r * 0.95, glass);
      front.position.set(0, 0.003, 0.0104);
      const face = display(w - 0.02, h - 0.02, r * 0.8, screen, crop);
      face.position.set(0, 0.01, 0.0108);
      const island = display(w * 0.27, w * 0.078, w * 0.039, black);
      island.position.set(0, h - 0.01 - w * 0.115, 0.0111);
      g.add(slab(w, h, 0.02, r, r, titanium), front, face, island);
      // Volume and action buttons on the left, the side button on the right
      for (const [x, y, long] of [[-1, 0.79, 0.03], [-1, 0.7, 0.055], [-1, 0.6, 0.055], [1, 0.68, 0.09]]) {
        const b = new Mesh(new BoxGeometry(0.004, long * scale * 1.1, 0.007), titanium);
        b.position.set((x * (w + 0.002)) / 2, y * h, 0);
        g.add(b);
      }
      return g;
    };
    /** The app's real icon, standing on the table as a thick tile */
    const tile = (side: number, x: number, z: number, turn: number) => {
      const map = new Texture();
      map.colorSpace = SRGBColorSpace;
      map.flipY = false;
      map.anisotropy = 8;
      const g = new Group();
      const face = display(side - 0.004, side - 0.004, side * 0.25, new MeshBasicMaterial({ map }));
      face.position.set(0, 0.002, 0.0207);
      g.add(slab(side, side, 0.04, side * 0.25, side * 0.25, metal), face);
      g.position.set(x, 0, z);
      g.rotation.set(-0.07, (turn * Math.PI) / 180, 0);
      body.add(g);
      if (look.kind === "duo") beside.push({ g, x });
      loader.loadAsync(icon).then((bitmap) => { map.image = bitmap; map.needsUpdate = true; changed(); }).catch(() => { g.visible = false; });
    };

    if (look.kind === "board") {
      const [h, c] = tones[look.tone];
      lid.add(slab(sw, sh, t, 0.026, 0.009, new MeshStandardMaterial({ color: paint(`oklch(0.74 ${c * 1.7 + 0.01} ${h})`), roughness: 0.75 })));
      // The back of the board is pale, so code reads well on it
      const back = new Mesh(new ShapeGeometry(outline(sw - 0.012, sh - 0.012, 0.022, 0.006), 10), metal);
      back.rotation.y = Math.PI;
      back.position.set(0, 0.006, -t / 2 - 0.001);
      lid.add(back);
      tile(0.36, -0.345, 0.12, 9);
      for (const n of [0, 1]) {
        const p = phone(1, voice(n + 1));
        p.position.set(0.02 + n * 0.335, 0, 0.13 - 0.03 * n);
        p.rotation.y = (-n * 7 * Math.PI) / 180;
        body.add(p);
      }
    } else {
      const w = sw - 0.024;
      const face = display(w, w / 1.6, 0.007, screen, look.kind === "duo" ? duoWindow : undefined);
      face.position.set(0, sh - 0.012 - w / 1.6, t / 2 + 0.0012);
      const bezel = display(sw - 0.008, sh - 0.008, 0.015, glass);
      bezel.position.set(0, 0.004, t / 2 + 0.0004);
      lid.add(slab(sw, sh, t, 0.018, 0.006, metal), bezel, face);
      const block = (bw: number, bh: number, bd: number, y: number, z: number, m: Material = metal) => {
        const b = new Mesh(new RoundedBoxGeometry(bw, bh, bd, 3, Math.min(bh / 2.200, 0.01)), m);
        b.position.set(0, y + bh / 2, z);
        body.add(b);
      };
      if (look.kind === "monitor") {
        block(0.38, 0.012, 0.24, 0, 0.02);
        block(0.13, 0.1, 0.02, 0.006, -0.021);
      } else if (look.kind === "till") {
        block(0.6, 0.088, 0.36, 0, 0.02);
        block(0.572, 0.064, 0.01, 0.012, 0.2);
        const lock = new Mesh(new CylinderGeometry(0.009, 0.009, 0.006, 24).rotateX(Math.PI / 2), dark);
        lock.position.set(0, 0.046, 0.207);
        body.add(lock);
      } else {
        block(1, 0.017, 0.52, 0, 0.26);
        const deck = new Mesh(new PlaneGeometry(0.98, 0.509).rotateX(-Math.PI / 2), keys);
        deck.position.set(0, 0.0175, 0.262);
        const hinge = new Mesh(new CylinderGeometry(0.0085, 0.0085, 0.86, 16).rotateZ(Math.PI / 2), dark);
        hinge.position.set(0, 0.015, 0);
        body.add(deck, hinge);
        if (look.kind === "duo") {
          const p = phone(look.icon ? 0.92 : 0.8, duoPhone);
          p.position.set(0.635, 0, look.icon ? 0.24 : 0.16);
          p.rotation.y = (-10 * Math.PI) / 180;
          body.add(p);
          beside.push({ g: p, x: 0.635 });
          if (look.icon) tile(0.17, -0.6, 0.3, 12);
        }
      }
    }

    const target = new Mesh(new BoxGeometry(1.06, 0.66, 0.3).translate(0, 0.33, 0));
    target.visible = false; // only for clicks; a ray still finds it
    target.userData.i = i;
    spot.add(target);

    loader.loadAsync(src).then((bitmap) => {
      texture.image = bitmap;
      texture.needsUpdate = true;
      renderer.initTexture(texture); // sent to the graphics chip now, not in the middle of a spin
      canvas.dataset.ready = "";
      changed();
    }).catch(() => { canvas.dataset.ready = ""; });

    return { spot, body, lid, shades, target, lean: (lean * Math.PI) / 180, turn: 0 };
  });

  let turned = -1;
  let near = { dz: 0.42, dy: -0.03 };
  let ratio = Math.min(devicePixelRatio, 2);
  let size = { w: 1, h: 1 };
  let slow = 0;
  const ray = new Raycaster();

  return {
    /** `unit` is the width of a laptop in pixels, `floor` the height of the floor line from the top */
    resize(w: number, h: number, unit: number, floor: number, phone: boolean) {
      size = { w, h };
      near = phone ? { dz: 0.64, dy: 0.04 } : { dz: 0.42, dy: -0.03 };
      for (const { g, x } of beside) g.position.x = x * (phone ? 0.77 : 1);
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      const n = 0.4;
      const k = n / AWAY;
      const x = (w / 2 / unit) * k;
      camera.projectionMatrix.makePerspective(-x, x, (floor / unit - EYE) * k, ((floor - h) / unit - EYE) * k, n, 12);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    },
    tone(name: Look["tone"]) { wanted = wall[name]; },
    turn(i: number) { turned = i; },
    /** Which project is under a point, or -1 */
    hit(x: number, y: number) {
      ray.setFromCamera(new Vector2((x / size.w) * 2 - 1, 1 - (y / size.h) * 2), camera);
      const found = ray.intersectObjects(items.filter((it) => it.spot.visible).map((it) => it.target))[0];
      return found ? (found.object.userData.i as number) : -1;
    },
    /** Draws one frame. Returns true while something of its own is still moving. */
    draw(pos: number, dt: number, calm: boolean) {
      let busy = false;
      const n = items.length;
      table.rotation.y = -pos * STEP;
      const mix = calm ? 1 : 1 - Math.exp(-dt * 5);
      fog.color.lerp(wanted, mix);
      const gap = Math.abs(fog.color.r - wanted.r) + Math.abs(fog.color.g - wanted.g) + Math.abs(fog.color.b - wanted.b);
      if (gap > 0.002) busy = true;
      else fog.color.copy(wanted);

      items.forEach((it, i) => {
        const far = Math.abs(((((i - pos) % n) + n * 1.5) % n) - n / 2);
        it.spot.visible = far < 2.7;
        const goal = i === turned ? 1 : 0;
        if (it.turn !== goal) {
          it.turn = calm ? goal : goal ? Math.min(1, it.turn + dt / 0.95) : Math.max(0, it.turn - dt / 0.95);
          if (it.turn !== goal) busy = true;
        }
        if (!it.spot.visible) return;
        // Picked up, turned round and set down nearer
        const e = smooth(it.turn);
        it.body.rotation.y = e * Math.PI;
        it.body.position.set(0, near.dy * e + Math.sin(e * Math.PI) * 0.055, near.dz * e);
        it.lid.rotation.x = -it.lean * (1 - e);
        const clear = 1 - Math.min(1, Math.max(0, (far - 0.5) / 2.1));
        for (const s of it.shades) {
          s.m.material.opacity = s.strength * clear * clear * (1 - Math.sin(e * Math.PI) * 0.35);
          s.m.position.z = s.z * (1 - 2 * e) + near.dz * e;
        }
      });

      // On a weak graphics chip, trade a little sharpness for smooth movement
      if (dt > 0.026) slow++;
      else slow = Math.max(0, slow - 0.5);
      if (slow > 14 && ratio > 1) {
        ratio = Math.max(1, ratio * 0.75);
        slow = 0;
        renderer.setPixelRatio(ratio);
      }
      renderer.render(scene, camera);
      return busy;
    },
    /** Called when a picture has arrived and the scene should be drawn again */
    onChange(run: () => void) { changed = run; },
  };
}

export type Stage = ReturnType<typeof createStage>;
let kept: { canvas: HTMLCanvasElement; stage: Stage } | undefined;
/** Setting up takes a moment, so one stage is made and kept for the whole visit */
export function getStage() {
  if (!kept) {
    const canvas = document.createElement("canvas");
    kept = { canvas, stage: createStage(canvas) };
  }
  return kept;
}
