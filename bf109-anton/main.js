import { detailing } from "./skin.js";
// Messerschmitt Bf 109 A «Anton» — procedural Three.js model.
// Axes: +x = nose, +y = up, +z = right wing (starboard). Units ≈ metres.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { DecalGeometry } from "three/addons/geometries/DecalGeometry.js";

// ---------- scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xced3d3);
scene.fog = new THREE.Fog(0xced3d3, 30, 90);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.71;

const camera = new THREE.PerspectiveCamera(
  35,
  window.innerWidth / window.innerHeight,
  0.018,
  200,
);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 0.23;
controls.maxDistance = 40;

scene.add(new THREE.HemisphereLight(0xebeefa, 0x676151, 0.52));
const sun = new THREE.DirectionalLight(0xfff3dd, 3.2);
sun.position.set(5, 14, -5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -9,
  right: 9,
  top: 9,
  bottom: -9,
  near: 1,
  far: 40,
});
sun.shadow.bias = -0.0005;
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(60, 64),
  new THREE.MeshStandardMaterial({ color: 0x696e70, roughness: 1 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
const shadowTex = canvasTex((ctx, w, h) => {
  const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  grad.addColorStop(0, "#000d");
  grad.addColorStop(0.34, "#0005");
  grad.addColorStop(1, "#0000");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
});
function groundShade(x, z, w, h, opacity) {
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
  shade.position.set(x, 0.003, z);
  shade.rotation.x = -Math.PI / 2;
  scene.add(shade);
  return shade;
}
const contact = [
  groundShade(0, 0, 12, 4, 0.39),
  groundShade(1.1, 0, 4.4, 11, 0.26),
  groundShade(2.7, 1.034, 0.98, 0.62, 1),
  groundShade(2.7, -1.034, 0.98, 0.62, 1),
  groundShade(-3.1, 0, 0.48, 0.36, 1),
];

// ---------- materials ----------
const std = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.15,
    side: THREE.DoubleSide,
    ...extra,
  });
const M = {
  skin: std(0x999e9e, { roughness: 0.455, metalness: 0.6 }), // Pale silver interpretation
  dark: std(0x2b2d2a, { roughness: 0.7 }),
  metal: std(0x6f7270, { metalness: 0.6, roughness: 0.4 }),
  exhaust: std(0x4a3528, { roughness: 0.9 }),
  tire: std(0x1b1b1b, { roughness: 0.95, metalness: 0 }),
  prop: std(0x877b6b, { roughness: 0.6, metalness: 0.05 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0x7192a1,
    roughness: 0.05,
    metalness: 0,
    transparent: true,
    opacity: 0.37,
    side: THREE.DoubleSide,
    depthWrite: false,
  }),
};

// ---------- geometry helpers ----------
function catmull(a, b, c, d, t) {
  const t2 = t * t,
    t3 = t2 * t;
  return (
    0.5 *
    (2 * b +
      (-a + c) * t +
      (2 * a - 5 * b + 4 * c - d) * t2 +
      (-a + 3 * b - 3 * c + d) * t3)
  );
}
// Smoothly resample a table of numeric rows to n rows.
function sampleStations(rows, n) {
  const k = rows.length,
    out = [];
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * (k - 1);
    const i1 = Math.min(Math.floor(t), k - 2),
      f = t - i1;
    const p0 = rows[Math.max(i1 - 1, 0)],
      p1 = rows[i1],
      p2 = rows[i1 + 1],
      p3 = rows[Math.min(i1 + 2, k - 1)];
    out.push(p1.map((_, c) => catmull(p0[c], p1[c], p2[c], p3[c], f)));
  }
  return out;
}
// Superellipse ring in the y-z plane at station x.
function ring(x, yc, w, ht, hb, m = 48, p = 2.4) {
  const pts = [],
    e = 2 / p;
  for (let j = 0; j < m; j++) {
    const a = (j / m) * Math.PI * 2,
      c = Math.cos(a),
      s = Math.sin(a);
    pts.push(
      new THREE.Vector3(
        x,
        yc + (s >= 0 ? ht : hb) * Math.sign(s) * Math.abs(s) ** e,
        w * Math.sign(c) * Math.abs(c) ** e,
      ),
    );
  }
  return pts;
}
// Closed loops with equal point counts -> skinned mesh with end caps.
function loft(sections, { caps = true } = {}) {
  const m = sections[0].length,
    pos = [],
    idx = [];
  for (const s of sections) for (const p of s) pos.push(p.x, p.y, p.z);
  for (let i = 0; i < sections.length - 1; i++)
    for (let j = 0; j < m; j++) {
      const a = i * m + j,
        b = i * m + ((j + 1) % m),
        c = (i + 1) * m + j,
        d = (i + 1) * m + ((j + 1) % m);
      idx.push(a, c, b, b, c, d);
    }
  if (caps)
    for (const si of [0, sections.length - 1]) {
      const ctr = new THREE.Vector3();
      sections[si].forEach((p) => ctr.add(p));
      ctr.divideScalar(m);
      const ci = pos.length / 3;
      pos.push(ctr.x, ctr.y, ctr.z);
      for (let j = 0; j < m; j++)
        idx.push(ci, si * m + j, si * m + ((j + 1) % m));
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// NACA-style symmetric section with slight camber: returns [xc 0..1, y] around the loop.
function airfoil(t, n = 20, camber = 0) {
  const yt = (x) =>
    5 *
    t *
    (0.2969 * Math.sqrt(x) -
      0.126 * x -
      0.3516 * x * x +
      0.2843 * x ** 3 -
      0.1036 * x ** 4);
  const yc = (x) => camber * 4 * x * (1 - x);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const x = 0.5 * (1 + Math.cos((Math.PI * i) / n));
    pts.push([x, yc(x) + yt(x)]);
  }
  for (let i = 0; i < n; i++) {
    const x = 0.5 * (1 - Math.cos((Math.PI * i) / n));
    pts.push([x, yc(x) - yt(x)]);
  }
  return pts;
}
function mesh(geo, mat, parent) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function rod(a, b, r, mat, parent, r2 = r) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const m = mesh(
    new THREE.CylinderGeometry(r2, r, dir.length(), r > 0.025 ? 28 : 12),
    mat,
    parent,
  );
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}

// ---------- airframe ----------
const plane = new THREE.Group();
scene.add(plane);
const gear = new THREE.Group();
plane.add(gear);

const V = (...xyz) => new THREE.Vector3(...xyz);
const detail = detailing(plane);
const along = (a, b) => (t) => a + (b - a) * t;
const line = (x, y, X, Y) => (t) => [along(x, X)(t), along(y, Y)(t)];
const oval = (x, y, a, b) => (t) => [
  x + a * Math.cos(2 * Math.PI * t),
  y + b * Math.sin(2 * Math.PI * t),
];
function box(parent, mat, x, y, z, w, h, d) {
  const obj = mesh(new THREE.BoxGeometry(w, h, d), mat, parent);
  obj.position.set(x, y, z);
  return obj;
}
function patch(rows, mat, parent = plane) {
  const geo = new THREE.BufferGeometry(),
    indices = [],
    n = rows[0].length;
  geo.setFromPoints(rows.flat());
  for (let i = 1; i < rows.length; i++)
    for (let j = 1; j < n; j++) {
      const a = i * n + j;
      indices.push(a - n - 1, a - n, a, a - n - 1, a, a - 1);
    }
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return mesh(geo, mat, parent);
}
const range = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
const panel = std(0x8e9394, { metalness: 0.48 });
const black = std(0x17191a, { roughness: 0.78 });
const cream = std(0xe4e1d6);
const trim = std(0x595c5a);
const brass = std(0xab8843, { metalness: 0.62 });
const rubber = std(0x232422, { roughness: 0.95 });

// Fixed object-space grain, subtle sheet-to-sheet variations and exhaust staining.
// A tiled noise texture keeps the finish stable while the camera moves.
const grain = canvasTex(
  (ctx, w, h) => {
    const pixels = ctx.createImageData(w, h);
    let seed = 615;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = seed >>> 24;
      pixels.data[i + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
  },
  512,
  512,
);
grain.colorSpace = THREE.NoColorSpace;
grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
function agedMetal(material, part) {
  material.customProgramCacheKey = () => part;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: grain };
    shader.vertexShader =
      "varying vec3 surfacePoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n surfacePoint=position;",
      );
    shader.fragmentShader =
      "uniform sampler2D grain; varying vec3 surfacePoint;\n" +
      shader.fragmentShader
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
        vec3 p=surfacePoint;
        vec2 st=vec2(p.x+.34*p.z,p.y+.83*p.z);
        float speckle=texture2D(grain,st*.92).r-.5;
        float mottling=texture2D(grain,st*.057).r-.5;
        float streaks=texture2D(grain,st*vec2(.014,.215)).r-.5;
        float shade=1.+.118*speckle+.072*mottling+.048*streaks;
        ${
          part === "body"
            ? `
        float zone=floor((p.x+.83)*2.21);
        shade+=.039*sin(zone*27.3);
        float soot=exp(-pow(abs((p.y+.165+.046*(2.55-p.x))/.113),2.))
          *smoothstep(.2,2.52,p.x)*(1.-smoothstep(2.6,3.55,p.x));
        shade-=soot*(.36+.19*streaks);
        shade-=.16*(1.-smoothstep(-.55,-.03,p.y));
        shade-=.26*exp(-abs(p.y+.21)*5.)*smoothstep(-.6,.1,p.x)*(1.-smoothstep(1.7,2.3,p.x));`
            : ""
        }
        ${
          part === "wing"
            ? `
        float span=abs(p.z);
        float chord=(2.1-.057*span-p.x)/(2.37-.245*span);
        shade+=.032*sin(floor(span*4.15)*8.5);
        shade-=.14*(1.-smoothstep(.5,.82,span));
        shade-=.15*exp(-abs(chord-.77)*70.);
        shade-=.1*exp(-abs(chord-.115)*76.);
        if(chord>.77)shade+=.055*cos(span*34.);
        if(chord<.115)shade+=.06;`
            : ""
        }
        diffuseColor.rgb*=shade;`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
        roughnessFactor+=.09*mottling+.07*speckle+.07*streaks;`,
        );
  };
  return material;
}
const bodyMetal = agedMetal(M.skin.clone(), "body");
const wingMetal = agedMetal(M.skin.clone(), "wing");
agedMetal(M.skin, "plain");

// Stations traced approximately from the side profile, relative to the prop axis.
// x, waist, half breadth, crown, keel
const stations = sampleStations(
  [
    [-3.88, 0.21, 0.012, 0.27, 0.15],
    [-3.55, 0.22, 0.07, 0.45, 0.055],
    [-3.05, 0.21, 0.132, 0.49, -0.05],
    [-2.1, 0.19, 0.23, 0.57, -0.23],
    [-1, 0.16, 0.32, 0.66, -0.42],
    [0.045, 0.13, 0.37, 0.721, -0.56],
    [0.14, 0.11, 0.375, 0.718, -0.58],
    [0.54, 0.08, 0.395, 0.32, -0.61],
    [0.78, 0.06, 0.41, 0.3, -0.626],
    [1.5, 0.04, 0.443, 0.31, -0.64],
    [1.68, 0.04, 0.448, 0.46, -0.63],
    [1.86, 0.04, 0.45, 0.505, -0.61],
    [2.4, 0.03, 0.445, 0.49, -0.5],
    [2.84, 0.01, 0.43, 0.465, -0.32],
    [3.52, 0, 0.37, 0.408, -0.25],
    [3.78, 0, 0.327, 0.36, -0.22],
    [3.89, 0, 0.29, 0.26, -0.188],
  ],
  260,
);
function fusAt(x) {
  let lo = 0,
    hi = stations.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (stations[mid][0] < x) lo = mid;
    else hi = mid;
  }
  const a = stations[lo],
    b = stations[hi];
  return a.map((v, i) => along(v, b[i])((x - a[0]) / (b[0] - a[0])));
}
function skinPoint(x, t, side) {
  const [, y, w, top, bottom] = fusAt(x);
  const a = (t * Math.PI) / 2,
    s = Math.sin(a);
  const exp = 0.85 - 0.09 * THREE.MathUtils.smoothstep(x, 1.65, 2.13);
  return V(
    x,
    y + (s > 0 ? top - y : y - bottom) * Math.sign(s) * Math.abs(s) ** exp,
    side * w * Math.max(0, Math.cos(a)) ** exp,
  );
}
// Cut down the crown under the glazing and fold its edges into the sill.
function deck(x, t, side) {
  const pos = skinPoint(x, t, side);
  if (x > 0.51 && x < 1.46 && t > 0.29) {
    const u = (t - 0.29) / 0.71;
    const edge = skinPoint(x, 0.29, side);
    const rim = V(x, 0.311, side * 0.33);
    if (u < 0.28) return edge.lerp(rim, u / 0.28);
    if (u < 0.36) return rim.lerp(V(x, 0.306, side * 0.296), (u - 0.28) / 0.08);
    if (u < 0.64)
      return V(x, 0.306 - (0.424 * (u - 0.36)) / 0.28, side * 0.296);
    return V(x, -0.118, (side * 0.296 * (1 - u)) / 0.36);
  }
  return pos;
}
const fuselage = mesh(
  loft(
    stations.map(([x]) => [
      ...range(96, (t) => deck(x, 2 * t - 1, 1)).slice(0, -1),
      ...range(96, (t) => deck(x, 1 - 2 * t, -1)).slice(0, -1),
    ]),
  ),
  bodyMetal,
  plane,
);
const sidePoint = (x, y, side) => {
  const [, yc, , top, bottom] = fusAt(x);
  const s = (y - yc) / (y > yc ? top - yc : yc - bottom);
  return skinPoint(
    x,
    (Math.asin(
      Math.sign(s) *
        Math.min(1, Math.abs(s)) **
          (1 / (0.85 - 0.09 * THREE.MathUtils.smoothstep(x, 1.65, 2.13))),
    ) *
      2) /
      Math.PI,
    side,
  );
};
for (const side of [-1, 1]) {
  const skin = detail.surface(
    (x, t) => skinPoint(x, t, side),
    () => V(0, 0, side),
  );
  for (const x of [
    -3.02, -2.61, -2.17, -1.7, -1.25, -0.825, -0.365, 0.05, 0.52, 1.56, 2.05,
    2.67, 3.55, 3.79,
  ]) {
    const limit = x === 0.52 || x === 1.56 ? 0.28 : 0.985;
    skin.seam(line(x, -limit, x, limit));
    for (const dx of [-0.012, 0.012])
      skin.row(
        line(x + dx, -limit, x + dx, limit),
        x > 2 ? 0.093 : 0.035,
        x > 2 ? 0.007 : 0.0036,
        x > 2,
      );
  }
  for (const t of [-0.81, -0.51, -0.08, 0.32, 0.65, 0.95]) {
    skin.row(line(-3.48, t, 0.035, t), 0.041);
    if (t < 0.28) skin.row(line(0.065, t, 2.03, t), 0.039);
  }
  skin.seam(line(-3.49, 0.995, 0.04, 0.995));
  skin.seam(line(1.83, 0.995, 3.87, 0.995));
  const flat = detail.surface(
    (x, y) => sidePoint(x, y, side),
    () => V(0, 0, side),
  );
  flat.seam(line(0.055, 0.302, 0.497, 0.302));
  flat.seam(line(1.6, 0.302, 2.05, 0.302));
  flat.row(line(0.11, 0.285, 0.496, 0.285));
  flat.row(line(1.74, 0.285, 2.02, 0.285));
  flat.hatch(0.64, 0.117, 0.059, 0.059, 1);
  flat.hatch(1.85, 0.406, 0.052, 0.045, 0.45);
  flat.hatch(1.946, 0.186, 0.051, 0.051, 1);
  flat.hatch(3.458, 0.165, 0.05, 0.05, 1);
  if (side < 0) flat.hatch(-1.48, 0.085, 0.19, 0.167, 0.24);
  flat.seam(line(2.07, -0.231, 3.865, -0.231), 0.0025);
  flat.row(line(2.1, -0.208, 3.79, -0.208), 0.105, 0.008, true);
  flat.row(line(2.78, 0.075, 3.52, 0.075), 0.077, 0.007, true);
  flat.seam(line(2.78, 0.095, 3.54, 0.095));
}

// Thin, tapered early wing. Hinges, slats, ribs and inspection covers share its coordinates.
const wingY = (z) => -0.39 + Math.abs(z) * Math.tan(Math.PI / 30);
function foil(x) {
  return (
    5 *
    (0.2969 * Math.sqrt(Math.max(0, x)) -
      0.126 * x -
      0.3516 * x * x +
      0.2843 * x ** 3 -
      0.1036 * x ** 4)
  );
}
function wingPoint(z, u, side, face) {
  const end = Math.max(0, (z - 4.68) / 0.255);
  const lead = 2.1 - 0.057 * z - 0.13 * end ** 3;
  const chord = 2.37 - 0.245 * z - 0.37 * end ** 3;
  return V(
    lead - u * chord,
    wingY(z) +
      chord *
        (0.06 * u * (1 - u) +
          face * (0.145 - 0.007 * z) * foil(u) * (1 - 0.73 * end ** 3)),
    z * side,
  );
}
const wings = [];
for (const side of [-1, 1]) {
  const sections = range(86, (t) => {
    const z = 4.935 * t;
    return range(112, (s) =>
      wingPoint(z, (1 + Math.cos(2 * Math.PI * s)) / 2, side, s < 0.5 ? 1 : -1),
    ).slice(0, -1);
  });
  const wing = mesh(loft(sections), wingMetal, plane);
  wings.push([wing, side]);
  for (const face of [-1, 1]) {
    const w = detail.surface(
      (z, u) => wingPoint(z, u, side, face),
      () => V(0, face, 0),
    );
    for (const z of [0.54, 0.66, 1.28, 2.87, 4.59]) {
      w.seam(line(z, 0.004, z, z === 2.87 ? 0.998 : 0.762), 0.0025);
      w.row(line(z + 0.014, 0.032, z + 0.014, 0.75));
    }
    for (let z = 0.79; z < 4.64; z += 0.241)
      w.row(line(z, 0.126, z, 0.751), 0.034);
    for (const u of [0.035, 0.132, 0.31, 0.327, 0.565, 0.746, 0.795])
      w.row(line(0.55, u, 4.68, u), 0.035);
    w.seam(line(0.59, 0.77, 4.74, 0.77), 0.005);
    w.seam(line(0.8, 0.115, 4.64, 0.115), 0.0035);
    w.seam(line(0.8, 0.004, 0.8, 0.115));
    w.seam(line(4.64, 0.004, 4.64, 0.115));
    w.seam(line(0.59, 0.77, 0.59, 1), 0.004);
    w.seam(line(2.87, 0.77, 2.87, 1), 0.004);
    w.seam(line(4.74, 0.77, 4.74, 1), 0.004);
    w.seam(line(0.56, 0.318, 4.63, 0.318));
    for (const z of [1.09, 2.34, 3.18, 4.48]) {
      w.seam(line(z - 0.048, 0.776, z + 0.048, 0.776), 0.009);
      if (face < 0) w.hatch(z, 0.52, 0.082, 0.048, 1);
    }
    if (face < 0) {
      w.seam(oval(1.93, 0.406, 0.331, 0.17), 0.005);
      w.seam(line(0.77, 0.339, 1.63, 0.339), 0.004);
      w.seam(line(0.77, 0.473, 1.63, 0.473), 0.004);
    }
  }
  const lamp = mesh(
    new THREE.SphereGeometry(0.031, 16, 10),
    std(side < 0 ? 0x9d1c15 : 0x14644c),
    plane,
  );
  lamp.position.copy(wingPoint(4.933, 0.18, side, 1));
  lamp.scale.set(1.6, 0.68, 0.78);
}

// Braced tailplane and fabric-covered control surfaces.
for (const side of [-1, 1]) {
  function tail(z, u, face) {
    const end = Math.max(0, (z - 1.19) / 0.33);
    const c = 1.09 - 0.172 * z - 0.48 * end ** 3;
    return V(
      -2.976 - 0.12 * z - 0.21 * end ** 3 - u * c,
      0.635 + face * 0.092 * c * foil(u),
      side * z,
    );
  }
  mesh(
    loft(
      range(42, (t) =>
        range(64, (q) =>
          tail(1.52 * t, (1 + Math.cos(2 * Math.PI * q)) / 2, q < 0.5 ? 1 : -1),
        ).slice(0, -1),
      ),
    ),
    M.skin,
    plane,
  );
  for (const face of [-1, 1]) {
    const e = detail.surface(
      (z, u) => tail(z, u, face),
      () => V(0, face, 0),
    );
    e.seam(line(0.04, 0.576, 1.39, 0.576), 0.0045);
    e.seam(line(1.39, 0.576, 1.51, 0.397), 0.004);
    e.row(line(0.06, 0.552, 1.38, 0.552));
    for (let z = 0.16; z < 1.38; z += 0.18) e.row(line(z, 0.06, z, 0.54));
  }
  rod(
    V(-3.08, 0.01, side * 0.109),
    V(-3.38, 0.615, side * 0.89),
    0.024,
    M.skin,
    plane,
  );
}
const finRows = sampleStations(
  [
    [0.055, -3.39, -3.88],
    [0.12, -3.28, -4.27],
    [0.29, -2.93, -4.27],
    [0.5, -2.77, -4.24],
    [0.91, -3.067, -4.13],
    [1.189, -3.271, -3.965],
    [1.286, -3.36, -3.77],
    [1.305, -3.49, -3.62],
  ],
  64,
);
const fin = mesh(
  loft(
    finRows.map(([y, le, te]) =>
      airfoil(0.113, 32).map(([u, t]) =>
        V(le - u * (le - te), y, t * (le - te)),
      ),
    ),
  ),
  M.skin,
  plane,
);

for (const side of [-1, 1]) {
  const finSkin = detail.surface(
    (x, y) => {
      const hi = finRows.findIndex((r) => r[0] >= y);
      const a = finRows[hi - 1],
        b = finRows[hi],
        t = (y - a[0]) / (b[0] - a[0]);
      const le = along(a[1], b[1])(t),
        te = along(a[2], b[2])(t);
      return V(x, y, side * 0.113 * (le - te) * foil((le - x) / (le - te)));
    },
    () => V(0, 0, side),
  );
  finSkin.seam(line(-3.64, 0.17, -3.64, 1.235), 0.004);
  finSkin.row(line(-3.613, 0.184, -3.613, 1.198), 0.029);
  for (const [y, x] of [
    [0.511, -2.811],
    [0.752, -2.993],
    [1.028, -3.21],
  ]) {
    finSkin.seam(line(x, y, -3.632, y));
    finSkin.row(line(x, y + 0.018, -3.621, y + 0.018));
  }
  for (const y of [0.365, 0.83, 1.107])
    finSkin.seam(line(-3.641, y, -3.641, y + 0.052), 0.009);

  // The wing root fairing blends into the fuselage, with a folded flange.
  const fairing = (t, q) => {
    const z = 0.421 + 0.204 * q;
    const u = 0.045 + t * 0.948;
    const edge = wingPoint(z, u, side, 1);
    const height =
      edge.y + 0.101 * (1 - q) ** 2 * (0.35 + Math.sin(t * Math.PI) * 0.65);
    const body = sidePoint(edge.x, height, side);
    return V(edge.x, height, along(body.z, side * 0.625)(Math.sqrt(q)));
  };
  patch(
    range(50, (t) => range(16, (q) => fairing(t, q))),
    M.skin,
  );
  const flange = detail.surface(fairing, () => V(0, 1, side));
  flange.seam(line(0.02, 0.057, 0.99, 0.057), 0.0014);
  flange.row(line(0.03, 0.092, 0.98, 0.092), 0.055, 0.0045);
  flange.row(line(0.03, 0.82, 0.98, 0.82), 0.058, 0.0045);
}

// Flat panes and the narrow metal strips of the early side-hinged canopy.
const frame = std(0x909392, { metalness: 0.65 });
for (const side of [-1, 1]) {
  const sill = V(0.51, 0.313, side * 0.333),
    wind = V(1.59, 0.316, side * 0.34),
    front = V(1.222, 0.713, side * 0.249),
    rear = V(0.514, 0.713, side * 0.249),
    back = V(0.127, 0.71, side * 0.216);
  const corners = [wind, front, rear, back, sill];
  // Close the windscreen sill and the triangular shoulder behind the seat.
  const shoulder = (x) => skinPoint(x, 0.282, side);
  patch(
    range(32, (t) => {
      const foot = sill.clone().lerp(wind, t);
      return [foot, shoulder(foot.x)];
    }),
    M.skin,
  );
  patch(
    range(12, (t) => {
      const slope = back.clone().lerp(sill, t);
      return [slope, shoulder(slope.x)];
    }),
    M.skin,
  );
  const brow = V(1.59, 0.48, side * 0.215);
  patch(
    range(14, (t) => {
      const edge = wind.clone().lerp(brow, t);
      return [edge, skinPoint(1.76, 0.39 + t * 0.48, side)];
    }),
    M.skin,
  );
  patch(
    [
      [wind, shoulder(wind.x)],
      [skinPoint(1.76, 0.39, side), shoulder(1.76)],
    ],
    M.skin,
  );
  patch(
    [
      [brow, V(1.59, 0.48, 0)],
      [skinPoint(1.76, 0.87, side), skinPoint(1.76, 1, side)],
    ],
    M.skin,
  );
  rod(sill, wind, 0.0185, trim, plane);
  for (const point of corners) {
    const joint = mesh(new THREE.SphereGeometry(0.0165, 12, 8), frame, plane);
    joint.position.copy(point);
  }
  const pane = patch(
    [
      [sill, rear],
      [wind, front],
    ],
    M.glass,
  );
  pane.castShadow = false;
  for (const [a, b, c] of [
    [front, wind, V(1.59, 0.48, side * 0.215)],
    [sill, rear, back],
  ]) {
    patch(
      [
        [a, b],
        [c, c],
      ],
      M.glass,
    ).castShadow = false;
  }
  for (const [i, j] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 0],
    [4, 2],
  ]) {
    const a = corners[i],
      b = corners[j];
    rod(a, b, 0.016, frame, plane);
    const n = V(0, 0.15, side).normalize();
    const count = Math.ceil(a.distanceTo(b) / 0.111);
    for (let k = 0; k < count; k++)
      detail.head(
        a
          .clone()
          .lerp(b, (k + 0.5) / count)
          .addScaledVector(n, 0.0157),
        n,
        0.006,
        true,
      );
  }
  rod(front, V(1.59, 0.48, side * 0.215), 0.015, frame, plane);
  rod(wind, V(1.59, 0.48, side * 0.215), 0.015, frame, plane);
  rod(
    V(0.523, 0.339, side * 0.321),
    V(1.21, 0.339, side * 0.321),
    0.009,
    trim,
    plane,
  );
}
for (const [x, y, w] of [
  [0.127, 0.71, 0.216],
  [0.514, 0.713, 0.249],
  [1.222, 0.713, 0.249],
  [1.59, 0.48, 0.215],
])
  rod(V(x, y, -w), V(x, y, w), 0.016, frame, plane);
patch(
  [
    [V(0.127, 0.71, -0.216), V(0.127, 0.71, 0.216)],
    [V(0.514, 0.713, -0.249), V(0.514, 0.713, 0.249)],
    [V(1.222, 0.713, -0.249), V(1.222, 0.713, 0.249)],
    [V(1.59, 0.48, -0.215), V(1.59, 0.48, 0.215)],
  ],
  M.glass,
).castShadow = false;
// Cockpit well and instrument faces. These are representative early fittings.
const interior = std(0x40473f),
  leather = std(0x493729),
  webbing = std(0x998360);
box(plane, interior, 1, -0.114, 0, 0.955, 0.02, 0.591);
box(plane, interior, 0.529, 0.102, 0, 0.02, 0.407, 0.62);
box(plane, interior, 1.405, 0.139, 0, 0.09, 0.484, 0.6);
box(plane, leather, 0.754, 0.045, 0, 0.35, 0.069, 0.389);
box(plane, leather, 0.619, 0.319, 0, 0.062, 0.546, 0.398).rotation.z = 0.15;
box(plane, black, 1.396, 0.277, 0, 0.089, 0.37, 0.474);
const gauge = canvasTex((ctx, w, h) => {
  ctx.translate(w / 2, h / 2);
  ctx.fillStyle = "#151616";
  ctx.fillRect(-128, -128, 256, 256);
  ctx.strokeStyle = "#ddd8be";
  ctx.fillStyle = "#ddd8be";
  ctx.textAlign = "center";
  ctx.font = "bold 20px monospace";
  for (let i = -20; i <= 20; i++) {
    ctx.save();
    ctx.rotate(i * 0.13);
    ctx.lineWidth = i % 5 ? 2 : 5;
    ctx.beginPath();
    ctx.moveTo(0, -115);
    ctx.lineTo(0, i % 5 ? -105 : -95);
    ctx.stroke();
    if (!(i % 5)) ctx.fillText(String(4 + i / 5), 0, -70);
    ctx.restore();
  }
  ctx.fillRect(-4, -86, 8, 103);
});
const dial = std(0xffffff, { map: gauge, roughness: 0.4 });
for (const s of [-1, 1]) {
  box(plane, interior, 0.987, 0.09, s * 0.296, 0.9, 0.42, 0.033);
  box(plane, trim, 0.967, 0.313, s * 0.318, 0.87, 0.018, 0.046);
  box(plane, trim, 0.968, 0.163, s * 0.251, 0.555, 0.102, 0.069);
  for (let j = 0; j < 5; j++)
    rod(
      V(0.775 + j * 0.083, 0.206, s * 0.25),
      V(0.782 + j * 0.083, 0.242, s * 0.25),
      0.009,
      j === 1 ? brass : black,
      plane,
    );
  const belt = range(16, (t) =>
    [0.079, 0.138].map((z) =>
      V(
        0.613 + t * 0.084,
        0.584 - t * 0.459,
        s * (z + 0.021 * Math.sin(t * 5)),
      ),
    ),
  );
  patch(belt, webbing);
  box(plane, brass, 0.648, 0.417, s * 0.129, 0.012, 0.038, 0.068).rotation.z =
    0.17;
  box(plane, webbing, 0.658, 0.418, s * 0.129, 0.009, 0.019, 0.049).rotation.z =
    0.17;
  for (let i = 0; i < 3; i++)
    for (let row = 0; row < 3; row++) {
      const z = s * (i * 0.076 + 0.038),
        y = 0.405 - row * 0.086;
      rod(V(1.338, y, z), V(1.36, y, z), 0.035, M.metal, plane);
      const face = mesh(new THREE.CircleGeometry(0.03, 24), dial, plane);
      face.position.set(1.337, y, z);
      face.rotation.y = -Math.PI / 2;
      face.rotation.z = s * (row * 2.7 + i * 0.82);
    }
}
rod(V(1.02, -0.102, 0), V(0.94, 0.381, 0), 0.014, trim, plane);
rod(V(0.94, 0.381, 0), V(0.929, 0.458, 0), 0.024, black, plane);
rod(V(1.285, 0.44, 0), V(1.285, 0.515, 0), 0.033, trim, plane);
box(plane, M.glass, 1.273, 0.553, 0, 0.007, 0.072, 0.089).rotation.z = -0.29;
// Spinner and two-blade wooden propeller.
const PROP_X = 3.93,
  PROP_Y = 0;
const prop = new THREE.Group();
prop.position.set(PROP_X, PROP_Y, 0);
plane.add(prop);
{
  const prof = [];
  for (let i = 0; i <= 16; i++) {
    const h = (i / 16) * 0.406;
    prof.push(
      new THREE.Vector2(
        Math.max(0.195 * Math.sqrt(1 - (h / 0.406) ** 1.65), 0.001),
        h,
      ),
    );
  }
  const g = new THREE.LatheGeometry(prof, 32);
  g.rotateZ(-Math.PI / 2);
  mesh(g, cream, prop).position.x = -0.04;
  const collar = mesh(
    new THREE.TorusGeometry(0.191, 0.004, 8, 64),
    M.metal,
    prop,
  );
  collar.position.x = 0.014;
  collar.rotation.y = Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * i) / 6;
    rod(
      V(-0.007, 0.191 * Math.cos(a), 0.191 * Math.sin(a)),
      V(-0.007, 0.195 * Math.cos(a), 0.195 * Math.sin(a)),
      0.006,
      trim,
      prop,
    );
  }

  const blade = (dir) => {
    const R = 1.5,
      secs = [];
    for (let i = 0; i <= 14; i++) {
      const r = 0.18 + (i / 14) * (R - 0.18),
        f = r / R;
      let c = 0.089 + 0.118 * Math.sin(Math.PI * Math.min(f * 1.1, 1));
      if (f > 0.93)
        c *= Math.sqrt(Math.max(1 - ((f - 0.93) / 0.07) ** 2, 0.08));
      const beta = Math.atan(2.4 / (2 * Math.PI * r)),
        cb = Math.cos(beta),
        sb = Math.sin(beta);
      secs.push(
        airfoil(0.14 - 0.06 * f, 10).map(([xc, t]) => {
          const s = (xc - 0.35) * c,
            th = t * c;
          return new THREE.Vector3(
            s * sb + th * cb + 0.1,
            dir * r,
            dir * (s * cb - th * sb),
          );
        }),
      );
    }
    const paddle = mesh(loft(secs), M.prop, prop);
    paddle.name = "Pala";
    const edging = mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(secs.map((r) => r[10])),
        48,
        0.0035,
        6,
      ),
      brass,
      prop,
    );
    edging.name = "Pala";
  };
  blade(1);
  blade(-1);
  prop.rotation.x = 0.64;
}
const propDisc = new THREE.Mesh(
  new THREE.CircleGeometry(1.5, 48),
  new THREE.MeshBasicMaterial({
    color: 0x2a2a20,
    transparent: true,
    map: canvasTex((ctx, w, h) => {
      const radial = ctx.createRadialGradient(
        w / 2,
        h / 2,
        0,
        w / 2,
        h / 2,
        w / 2,
      );
      for (const [t, col] of [
        [0, "#fff0"],
        [0.11, "#fff0"],
        [0.14, "#fffe"],
        [0.38, "#fffa"],
        [0.84, "#fff5"],
        [0.99, "#fff3"],
        [1, "#fff0"],
      ])
        radial.addColorStop(t, col);
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, w, h);
    }),
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  }),
);
propDisc.rotation.y = Math.PI / 2;
propDisc.position.set(PROP_X + 0.1, PROP_Y, 0);
propDisc.visible = false;
plane.add(propDisc);

// Recessed exhaust strip with six oval openings on either side.
for (const side of [-1, 1]) {
  const strip = (x1, x2, y1, y2, mat, offset = 0.003) =>
    patch(
      range(28, (t) =>
        range(10, (q) => {
          const p = sidePoint(along(x1, x2)(t), along(y1, y2)(q), side);
          p.z += side * offset;
          return p;
        }),
      ),
      mat,
    );
  strip(2.705, 3.546, -0.22, 0.041, trim);
  strip(2.47, 3.86, -0.222, -0.136, black, 0.005);
  strip(3.742, 3.797, 0.119, 0.23, black);
  strip(2.41, 2.434, 0.083, 0.237, black);
  strip(2.41, 2.434, -0.151, -0.015, black);
  for (let j = 0; j < 6; j++) {
    const x = 2.6 + j * 0.149;
    const pos = sidePoint(x, -0.171, side);
    const lip = mesh(
      new THREE.TorusGeometry(0.043, 0.008, 8, 24),
      M.exhaust,
      plane,
    );
    lip.position.copy(pos);
    lip.position.z += side * 0.014;
    lip.scale.set(1.35, 0.72, 1);
    lip.rotation.y = side * 0.128;
    const bore = mesh(new THREE.CircleGeometry(0.042, 28), black, plane);
    bore.position.copy(lip.position);
    bore.scale.copy(lip.scale);
    bore.rotation.copy(lip.rotation);
  }
  const trough = mesh(new THREE.SphereGeometry(1, 32, 14), trim, plane);
  trough.scale.set(0.394, 0.029, 0.052);
  trough.position.set(2.56, 0.453, side * 0.17);
  trough.rotation.z = -0.042;
  rod(
    V(2.695, 0.466, side * 0.17),
    V(2.823, 0.46, side * 0.17),
    0.025,
    black,
    plane,
  );
}
const radiator = mesh(
  loft(
    sampleStations(
      [
        [2.28, -0.45, 0.237, 0.104, 0.129],
        [2.46, -0.468, 0.307, 0.215, 0.169],
        [2.94, -0.449, 0.337, 0.211, 0.216],
        [3.16, -0.433, 0.339, 0.217, 0.22],
        [3.193, -0.433, 0.326, 0.208, 0.204],
      ],
      32,
    ).map((r) => ring(...r, 48, 3.5)),
  ),
  M.skin,
  plane,
);
const core = mesh(
  loft([3.194, 3.198].map((x) => ring(x, -0.434, 0.3, 0.178, 0.178, 48, 3.5))),
  black,
  plane,
);
for (let i = -16; i <= 16; i++) {
  const z = i * 0.0175,
    h = 0.174 * (1 - (Math.abs(z) / 0.3) ** 3.5) ** (1 / 3.5);
  rod(V(3.201, -0.434 - h, z), V(3.201, -0.434 + h, z), 0.0028, M.metal, plane);
}
for (let i = -3; i <= 3; i++)
  rod(
    V(3.204, -0.434 + i * 0.046, -0.258),
    V(3.204, -0.434 + i * 0.046, 0.258),
    0.003,
    trim,
    plane,
  );
mesh(
  loft([2.77, 2.96].map((x) => ring(x, -0.455, 0.341, 0.219, 0.215, 48, 3.5))),
  trim,
  plane,
);
rod(V(3.884, 0, 0), V(3.942, 0, 0), 0.209, black, plane);
// Underwing oil cooler, port only.
mesh(
  loft(
    [
      [0.421, 0.089],
      [0.599, 0.105],
      [0.961, 0.103],
    ].map(([x, h]) => ring(x, -0.375, 0.192, h, h, 36, 4)),
  ),
  M.skin,
  plane,
).position.z = -1.24;
box(plane, black, 0.965, -0.395, -1.24, 0.009, 0.121, 0.308);
for (let i = -7; i <= 7; i++)
  box(plane, M.metal, 0.971, -0.395, -1.24 + i * 0.02, 0.004, 0.119, 0.003);
rod(
  V(1.62, wingY(3.72) - 0.053, 3.72),
  V(2.39, wingY(3.72) - 0.053, 3.72),
  0.013,
  M.metal,
  plane,
);
rod(
  V(2.37, wingY(3.72) - 0.053, 3.72),
  V(2.57, wingY(3.72) - 0.053, 3.72),
  0.008,
  brass,
  plane,
);

// Undercarriage. Axle caps, perforated hubs, brake lines and gear covers.
const MAIN_WHEEL_R = 0.321,
  TAIL_WHEEL_R = 0.132;
const MAIN_CENTER = { x: 2.396, y: -1.55 };
const tailAxle = V(-3.265, -0.247, 0);
for (const s of [-1, 1]) {
  const top = V(2.003, -0.37, s * 0.61),
    axle = V(MAIN_CENTER.x, MAIN_CENTER.y, s * 0.94);
  const leg = (t) => top.clone().lerp(axle, t);
  rod(top, axle, 0.044, M.metal, gear);
  rod(top, leg(0.57), 0.066, M.skin, gear);
  for (const t of [0.18, 0.52, 0.79, 0.92])
    rod(leg(t), leg(t + 0.037), t < 0.55 ? 0.074 : 0.058, trim, gear);
  const pipe = (t) => leg(t).add(V(-0.078, 0, -s * 0.032));
  rod(pipe(0.1), pipe(0.88), 0.009, rubber, gear);
  rod(pipe(0.88), axle, 0.01, rubber, gear);
  const door = (t, q) => leg(t).add(V(q, 0, s * 0.081));
  patch(
    [
      [door(0.03, -0.163), door(0.03, 0.178)],
      [door(0.66, -0.139), door(0.66, 0.161)],
      [door(0.763, -0.115), door(0.763, 0.136)],
    ],
    panel,
    gear,
  );
  for (const x of [-0.114, 0.124])
    rod(door(0.07, x), door(0.68, x), 0.009, M.skin, gear);
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const p = door(0.076 + 0.064 * i, sign * 0.096);
      rod(p, p.clone().add(V(0, 0, s * 0.005)), 0.006, M.metal, gear);
    }
  }
  const center = axle.clone().add(V(0, 0, s * 0.094));
  const hub = (r, z1, z2, mat, x = 0, y = 0) => {
    const p = (z) => center.clone().add(V(x, y, z * s));
    const cylinder = mesh(
      new THREE.CylinderGeometry(r, r, z2 - z1, r > 0.04 ? 48 : 8),
      mat,
      gear,
    );
    cylinder.position.copy(p((z1 + z2) / 2));
    cylinder.rotation.x = Math.PI / 2;
  };
  const torus = (r, t, z, mat) => {
    const obj = mesh(new THREE.TorusGeometry(r, t, 20, 64), mat, gear);
    obj.position.copy(center);
    obj.position.z += s * z;
    return obj;
  };
  torus(0.238, 0.083, 0, M.tire);
  for (const z of [-0.034, -0.017, 0, 0.017, 0.034])
    torus(0.238 + Math.sqrt(0.083 ** 2 - z * z) - 0.0007, 0.0018, z, rubber);
  torus(0.239, 0.002, 0.083, rubber);
  torus(0.21, 0.002, 0.078, rubber);
  hub(0.179, -0.083, 0.062, trim);
  torus(0.171, 0.009, 0.061, M.metal);
  hub(0.148, 0.061, 0.067, rubber);
  hub(0.085, 0.067, 0.077, M.metal);
  hub(0.045, 0.077, 0.095, trim);
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * i) / 5;
    hub(0.023, 0.067, 0.069, black, 0.116 * Math.cos(a), 0.116 * Math.sin(a));
    hub(0.008, 0.077, 0.085, M.metal, 0.063 * Math.cos(a), 0.063 * Math.sin(a));
  }
}
for (const s of [-1, 1])
  rod(
    V(-3.13, 0.061, s * 0.041),
    tailAxle.clone().add(V(0, 0, s * 0.051)),
    0.022,
    M.metal,
    plane,
  );
mesh(
  new THREE.TorusGeometry(0.093, 0.039, 12, 36),
  M.tire,
  plane,
).position.copy(tailAxle);
rod(
  tailAxle.clone().add(V(0, 0, -0.061)),
  tailAxle.clone().add(V(0, 0, 0.061)),
  0.058,
  panel,
  plane,
);
const counts = detail.finish();
document.querySelector("#counts").textContent =
  document.documentElement.lang === "en"
    ? counts.rivets.toLocaleString("en-US") +
      " rivets and " +
      counts.screws.toLocaleString("en-US") +
      " slotted screws in this model."
    : counts.rivets.toLocaleString("es-ES") +
      " remaches y " +
      counts.screws.toLocaleString("es-ES") +
      " tornillos modelados. La distribución es aproximada.";
// ---------- Legion Condor markings (decals) ----------
function canvasTex(draw, w = 256, h = 256) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const cross = (ctx, w, h, color, lw) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "butt";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, h);
  ctx.moveTo(w, 0);
  ctx.lineTo(0, h);
  ctx.stroke();
};
const roundelTex = canvasTex((ctx, w, h) => {
  ctx.save();
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2);
  ctx.fillStyle = "#141414";
  ctx.fill();
  ctx.clip();
  const m = w * 0.09;
  ctx.translate(m, m);
  cross(ctx, w - 2 * m, h - 2 * m, "#f2f2ee", w * 0.091);
  ctx.restore();
});
const rudderTex = canvasTex(
  (ctx, w, h) => {
    ctx.fillStyle = "#f2f2ee";
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.02, 0);
    cross(ctx, w * 0.9, h, "#141414", w * 0.13);
    ctx.restore();
  },
  256,
  512,
);
const whiteTex = canvasTex(
  (ctx, w, h) => {
    ctx.fillStyle = "#f2f2ee";
    ctx.fillRect(0, 0, w, h);
  },
  4,
  4,
);
const decalMat = (map) =>
  new THREE.MeshStandardMaterial({
    map,
    transparent: true,
    roughness: 0.6,
    metalness: 0.1,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    side: THREE.DoubleSide,
  });
function decal(target, pos, rot, size, map) {
  target.updateMatrixWorld();
  const d = new THREE.Mesh(
    new DecalGeometry(target, pos, new THREE.Euler(...rot), size),
    decalMat(map),
  );
  d.receiveShadow = true;
  plane.add(d);
}
plane.updateMatrixWorld(true);

// Orthogonal strokes match the 6-15 stencil photographed at Bujaraloz.
const code = canvasTex(
  (ctx) => {
    ctx.strokeStyle = "#181819";
    ctx.lineWidth = 17;
    ctx.lineJoin = "bevel";
    for (const path of [
      [
        [74, 11],
        [11, 11],
        [11, 114],
        [74, 114],
        [74, 57],
        [11, 57],
      ],
      [
        [96, 50],
        [141, 50],
      ],
      [
        [168, 3],
        [168, 122],
      ],
      [
        [268, 11],
        [201, 11],
        [201, 56],
        [264, 56],
        [264, 114],
        [194, 114],
      ],
    ]) {
      ctx.beginPath();
      for (const p of path) ctx.lineTo(...p);
      ctx.stroke();
    }
  },
  276,
  125,
);
const smallDisc = canvasTex((ctx, w, h) => {
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2);
  ctx.fillStyle = "#151517";
  ctx.fill();
  ctx.translate(0.353 * w, 0.353 * h);
  cross(ctx, w * 0.294, h * 0.294, "#f2eee2", 0.052 * w);
});
for (const s of [-1, 1]) {
  const rot = [0, s > 0 ? 0 : Math.PI, 0];
  const mark = (x, y, w, h, map) =>
    decal(fuselage, V(x, y, s * fusAt(x)[2]), rot, V(w, h, 0.313), map);
  mark(-0.908, 0.16, 0.693, 0.693, smallDisc);
  mark(-1.704, 0.148, 0.706, 0.283, code);
}
decal(fin, V(-3.969, 0.689, 0), [0, 0, 0], V(0.672, 1.31, 0.4), rudderTex);
for (const [w, s] of wings) {
  decal(
    w,
    V(1.16, wingY(4.76), s * 4.76),
    [-Math.PI / 2, 0, 0],
    V(2.4, 0.415, 1.2),
    whiteTex,
  );
  decal(
    w,
    V(1.18, wingY(4.036), s * 4.036),
    [-Math.PI / 2, 0, 0],
    V(1.141, 1.141, 1.2),
    roundelTex,
  );
}
// ---------- ground attitude: sit on main wheels + tailwheel ----------
// Solve for circular tyre contact, measuring radii along the world vertical.
const dx = MAIN_CENTER.x - tailAxle.x,
  dy = MAIN_CENTER.y - tailAxle.y;
const GROUND_PITCH =
  Math.asin((MAIN_WHEEL_R - TAIL_WHEEL_R) / Math.hypot(dx, dy)) -
  Math.atan2(dy, dx);
const contactY =
  MAIN_CENTER.x * Math.sin(GROUND_PITCH) +
  MAIN_CENTER.y * Math.cos(GROUND_PITCH) -
  MAIN_WHEEL_R;
const POSE = {
  ground: { pitch: GROUND_PITCH, y: -contactY },
  flight: { pitch: 0.02, y: 3.2 },
};

// ---------- UI + animation ----------
const state = { prop: false, rotate: false, flight: false };
const btn = (id) => document.getElementById(id);
function sync() {
  btn("btn-prop").setAttribute("aria-pressed", state.prop);
  btn("btn-rotate").setAttribute("aria-pressed", state.rotate);
  btn("btn-flight").setAttribute("aria-pressed", state.flight);
  controls.autoRotate = state.rotate;
}
btn("btn-prop").onclick = () => {
  state.prop = !state.prop;
  sync();
};
btn("btn-rotate").onclick = () => {
  state.rotate = !state.rotate;
  sync();
};
btn("btn-flight").onclick = () => {
  state.flight = !state.flight;
  if (state.flight) {
    state.prop = true;
    if (localFocus.y < -0.7) setView("34");
  }
  sync();
};
window.addEventListener("keydown", (e) => {
  if (e.code === "Escape") setView("34");
  if (e.code === "Space" && !e.target.closest("button,summary,a")) {
    e.preventDefault();
    state.prop = !state.prop;
    sync();
  }
});

const VIEWS = {
  34: [6.44, 4.87, 8.35],
  side: [0, 1.04, 11.5],
  front: [14, 0.72, 0.01],
  top: [0, 21.8, 0.01],
  motor: [1.23, 0.25, 2.38],
  cabina: [-0.88, 0.955, 2.09],
  ala: [0.14, 1.82, 0.81],
  remaches: [0.26, 0.097, 0.87],
  rueda: [0.48, 0.174, 1.78],
};
const focus = {
  motor: [2.97, -0.035, 0.39],
  cabina: [0.9, 0.45, 0.2],
  ala: [1.25, -0.035, 3.18],
  remaches: [1.96, 0.21, 0.41],
  rueda: [2.36, -1.346, 1.04],
};
const localFocus = V(0, 0, 0),
  lastTarget = V(0, 0, 0);
let viewTween = null;
function setView(name, point = null) {
  document.querySelector("details").open = false;
  if (name === "rueda" && state.flight) {
    state.flight = false;
    sync();
  }
  const offset = camera.position.clone().sub(controls.target);
  const close = point || focus[name];
  document.body.classList.toggle("inspecting", Boolean(close));
  const to = point ? offset.clone().setLength(0.81) : V(...VIEWS[name]);
  if (!close)
    to.multiplyScalar(name === "top" ? 1 : Math.max(1, 1.36 / camera.aspect));
  else if (!point) to.multiplyScalar(Math.max(1, 1.07 / camera.aspect));
  viewTween = {
    from: offset,
    to,
    start: localFocus.clone(),
    end: point || V(...(focus[name] || [0, 0, 0])),
    t: 0,
  };
  if (close) {
    state.rotate = false;
    sync();
  }
  document
    .querySelectorAll("[data-view]")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === name));
}
document
  .querySelectorAll("[data-view]")
  .forEach((b) => (b.onclick = () => setView(b.dataset.view)));
controls.addEventListener("start", () => {
  viewTween = null;
  document
    .querySelectorAll("[data-view]")
    .forEach((b) => b.setAttribute("aria-pressed", false));
});
controls.enablePan = false;
const raycaster = new THREE.Raycaster();
renderer.domElement.ondblclick = (e) => {
  raycaster.setFromCamera(
    {
      x: (e.clientX / innerWidth) * 2 - 1,
      y: 1 - (e.clientY / innerHeight) * 2,
    },
    camera,
  );
  const targets = [
    ...plane.children,
    ...(gear.visible ? gear.children : []),
    ...prop.children,
  ];
  const hit = raycaster.intersectObjects(
    targets.filter(
      (m) => m.isMesh && !m.isInstancedMesh && m !== propDisc && m.visible,
    ),
    false,
  )[0];
  if (hit) setView(null, plane.worldToLocal(hit.point));
};
camera.position
  .copy(V(...VIEWS["34"]))
  .multiplyScalar(Math.max(1, 1.36 / camera.aspect));
controls.target.set(0, 0, 0);
sync();
const clock = new THREE.Clock();
let pitch = POSE.ground.pitch,
  height = POSE.ground.y,
  propSpeed = 0;
let dirty = true;
controls.addEventListener("change", () => (dirty = true));
renderer.setAnimationLoop(() => {
  if (
    !dirty &&
    !viewTween &&
    !state.prop &&
    !state.flight &&
    !state.rotate &&
    propSpeed < 0.002 &&
    Math.abs(height - POSE.ground.y) < 0.0001
  ) {
    clock.getDelta();
    return;
  }
  dirty = false;
  const dt = Math.min(clock.getDelta(), 0.16),
    t = clock.elapsedTime;
  const pose = state.flight ? POSE.flight : POSE.ground;
  const k = 1 - Math.exp(-dt * 2.5);
  pitch += (pose.pitch - pitch) * k;
  height += (pose.y - height) * k;
  plane.rotation.z = pitch;
  plane.rotation.x = state.flight ? Math.sin(t * 0.7) * 0.04 : 0;
  plane.position.y = height + (state.flight ? Math.sin(t * 1.1) * 0.08 : 0);
  contact.forEach((shade) => (shade.visible = !state.flight));
  gear.visible = !(state.flight && height > 1);

  const goal = !state.prop ? 0 : state.flight ? 60 : 9;
  propSpeed += (goal - propSpeed) * (1 - Math.exp(-dt * 1.5));
  prop.rotation.x += propSpeed * dt;
  propDisc.visible = propSpeed > 25;
  for (const part of prop.children)
    if (part.name === "Pala") part.visible = !propDisc.visible;

  plane.updateMatrixWorld(true);
  if (viewTween) {
    const t = (viewTween.t = Math.min(viewTween.t + dt * 1.9, 1));
    const ease = t * t * (3 - 2 * t);
    localFocus.lerpVectors(viewTween.start, viewTween.end, ease);
    camera.position
      .lerpVectors(viewTween.from, viewTween.to, ease)
      .add(lastTarget);
    if (t === 1) viewTween = null;
  }
  controls.target.copy(localFocus).applyMatrix4(plane.matrixWorld);
  camera.position.add(controls.target).sub(lastTarget);
  lastTarget.copy(controls.target);
  controls.maxPolarAngle = Math.acos(
    THREE.MathUtils.clamp(
      (0.045 - controls.target.y) / camera.position.distanceTo(controls.target),
      -0.9999,
      -0.001,
    ),
  );
  if (controls.update()) dirty = true;
  counts.update(plane.worldToLocal(camera.position.clone()));
  renderer.render(scene, camera);
});
window.addEventListener("resize", () => {
  dirty = true;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  const active = document.querySelector('[data-view][aria-pressed="true"]');
  if (active) setView(active.dataset.view);
  renderer.setSize(window.innerWidth, window.innerHeight);
});
